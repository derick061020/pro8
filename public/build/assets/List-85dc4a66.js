import { V as VueCkeditor, C as ClassicEditor } from "./vue-ckeditor5-5219b520.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
const AddEdit_vue_vue_type_style_index_0_scoped_f372debf_lang = "";
const AddEdit_vue_vue_type_style_index_1_lang = "";
const _sfc_main$1 = {
  components: {
    "vue-ckeditor": VueCkeditor.component
  },
  props: {
    visible: {
      type: Boolean,
      required: true,
      default: false
    },
    post: {
      type: Object,
      required: false,
      default: null
    },
    establishments: {
      type: Array,
      required: true
    },
    userType: {
      type: String,
      required: true
    },
    establishmentId: {
      type: Number,
      required: true
    }
  },
  data() {
    return {
      form: {},
      title: "",
      errors: {},
      loading: false,
      uploadingImage: false,
      previewVisible: false,
      editorReady: false,
      editorKey: 0,
      editors: {
        classic: ClassicEditor
      },
      editorConfig: {
        licenseKey: "GPL",
        toolbar: {
          items: [
            "heading",
            "|",
            "bold",
            "italic",
            "link",
            "bulletedList",
            "numberedList",
            "|",
            "outdent",
            "indent",
            "|",
            "blockQuote",
            "insertTable",
            "mediaEmbed",
            "|",
            "undo",
            "redo",
            "|",
            "sourceEditing"
          ],
          shouldNotGroupWhenFull: true
        },
        table: {
          contentToolbar: ["tableColumn", "tableRow", "mergeTableCells"]
        },
        // Config de enlaces: si el usuario escribe una URL sin protocolo
        // (ej. "www.sitio.com") se le antepone https:// para que el enlace
        // funcione, y los enlaces externos abren en pestaña nueva.
        link: {
          addTargetToExternalLinks: true,
          defaultProtocol: "https://"
        }
      }
    };
  },
  computed: {
    coverUrl() {
      if (this.form.image && this.form.image.url) {
        return this.form.image.url;
      }
      return this.form.image_url || null;
    },
    coverStyle() {
      return this.coverUrl ? { backgroundImage: `url(${this.coverUrl})` } : {};
    },
    videoEmbedUrl() {
      return this.toEmbedUrl(this.form.video_url);
    }
  },
  methods: {
    onOpen() {
      this.errors = {};
      this.previewVisible = false;
      this.editorReady = false;
      this.editorKey += 1;
      if (this.post) {
        this.title = "Editar entrada";
        this.form = {
          title: this.post.title,
          author: this.post.author,
          excerpt: this.post.excerpt,
          content: this.post.content || "",
          cover_type: this.post.cover_type || "image",
          video_url: this.post.video_url || "",
          published: this.post.published,
          published_at: this.post.published_at,
          establishment_id: this.post.establishment_id || this.establishmentId,
          image: null,
          image_url: this.post.image_url,
          image_name: this.post.image
        };
      } else {
        this.title = "Nueva entrada";
        this.form = {
          title: "",
          author: "",
          excerpt: "",
          content: "",
          cover_type: "image",
          video_url: "",
          published: true,
          published_at: this.today(),
          establishment_id: this.establishmentId,
          image: null,
          image_url: null,
          image_name: null
        };
      }
      this.$nextTick(() => {
        this.editorReady = true;
        this.applyInitialEditorContent();
      });
    },
    // Fuerza el contenido dentro del editor CKEditor. La instancia se crea de
    // forma asíncrona, por eso reintentamos hasta que esté lista.
    applyInitialEditorContent(retries = 40) {
      if (retries <= 0)
        return;
      const editor = this.$refs.editor;
      if (!editor || !editor.instance) {
        setTimeout(() => this.applyInitialEditorContent(retries - 1), 25);
        return;
      }
      const value = this.form.content || "";
      if (editor.instance.getData() !== value) {
        editor.instance.setData(value);
      }
    },
    today() {
      const d = /* @__PURE__ */ new Date();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${d.getFullYear()}-${m}-${day}`;
    },
    formatDate(value) {
      if (!value)
        return "";
      const parts = String(value).split("-");
      if (parts.length === 3) {
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
      }
      return value;
    },
    // Normaliza una URL de video a su forma incrustable (espejo de la lógica del modelo PHP).
    toEmbedUrl(url) {
      url = (url || "").trim();
      if (!url)
        return null;
      const iframeMatch = url.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i);
      if (iframeMatch) {
        url = iframeMatch[1];
      }
      const ytId = this.extractYoutubeId(url);
      if (ytId) {
        return `https://www.youtube.com/embed/${ytId}`;
      }
      const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
      if (vimeo) {
        return `https://player.vimeo.com/video/${vimeo[1]}`;
      }
      if (/^https?:\/\//i.test(url)) {
        return url;
      }
      return null;
    },
    extractYoutubeId(url) {
      const patterns = [
        /youtube\.com\/watch\?(?:.*&)?v=([\w-]{11})/i,
        /youtu\.be\/([\w-]{11})/i,
        /youtube\.com\/embed\/([\w-]{11})/i,
        /youtube\.com\/shorts\/([\w-]{11})/i,
        /youtube\.com\/v\/([\w-]{11})/i
      ];
      for (const p of patterns) {
        const m = url.match(p);
        if (m)
          return m[1];
      }
      return null;
    },
    openPreview() {
      this.previewVisible = true;
    },
    onPickImage(event) {
      const file = (event.target.files || [])[0];
      if (!file)
        return;
      this.uploadingImage = true;
      const fd = new FormData();
      fd.append("file", file);
      fd.append("type", "image");
      this.$http.post("/items/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" }
      }).then((response) => {
        const data = response.data && response.data.data ? response.data.data : null;
        if (data && data.temp_path) {
          this.$set(this.form, "image", {
            filename: data.filename,
            temp_path: data.temp_path,
            url: data.temp_image
          });
          this.form.image_url = data.temp_image;
        }
      }).catch((error) => this.axiosError(error)).finally(() => {
        this.uploadingImage = false;
        event.target.value = "";
      });
    },
    removeImage() {
      this.form.image = { filename: null, temp_path: null };
      this.form.image_url = null;
      this.form.image_name = null;
    },
    payload() {
      return {
        title: this.form.title,
        author: this.form.author,
        excerpt: this.form.excerpt,
        content: this.form.content,
        cover_type: this.form.cover_type || "image",
        video_url: this.form.cover_type === "video" ? this.form.video_url : null,
        published: this.form.published,
        published_at: this.form.published_at,
        establishment_id: this.form.establishment_id,
        // image: objeto {filename, temp_path} para subida nueva, o {filename}
        // para conservar la existente, o null para quitarla.
        image: this.resolveImagePayload()
      };
    },
    resolveImagePayload() {
      if (this.form.image) {
        return this.form.image;
      }
      if (this.form.image_name) {
        return { filename: this.form.image_name, temp_path: null };
      }
      return null;
    },
    onStore() {
      this.loading = true;
      this.$http.post("/hotels/blog/store", this.payload()).then((response) => {
        this.$emit("onAddItem", response.data.data);
        this.onClose();
      }).finally(() => {
        this.loading = false;
      }).catch((error) => {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors || {};
        } else {
          this.axiosError(error);
        }
      });
    },
    onUpdate() {
      this.loading = true;
      this.$http.put(`/hotels/blog/${this.post.id}/update`, this.payload()).then((response) => {
        this.$emit("onUpdateItem", response.data.data);
        this.onClose();
      }).finally(() => {
        this.loading = false;
      }).catch((error) => {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors || {};
        } else {
          this.axiosError(error);
        }
      });
    },
    onSubmit() {
      if (this.post) {
        this.onUpdate();
      } else {
        this.onStore();
      }
    },
    onClose() {
      this.editorReady = false;
      this.$emit("update:visible", false);
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.visible, "top": "4vh", "width": "860px", "custom-class": "blog-editor-dialog" }, on: { "close": _vm.onClose, "open": _vm.onOpen } }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.onSubmit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label", attrs: { "for": "title" } }, [_vm._v("Título")]), _c("el-input", { class: { "is-invalid": _vm.errors.title }, attrs: { "type": "text", "id": "title" }, model: { value: _vm.form.title, callback: function($$v) {
    _vm.$set(_vm.form, "title", $$v);
  }, expression: "form.title" } }), _vm.errors.title ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.title[0]) + " ")]) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label", attrs: { "for": "author" } }, [_vm._v("Autor")]), _c("el-input", { attrs: { "type": "text", "id": "author" }, model: { value: _vm.form.author, callback: function($$v) {
    _vm.$set(_vm.form, "author", $$v);
  }, expression: "form.author" } })], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label", attrs: { "for": "published_at" } }, [_vm._v("Fecha de publicación")]), _c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "placeholder": "Selecciona una fecha" }, model: { value: _vm.form.published_at, callback: function($$v) {
    _vm.$set(_vm.form, "published_at", $$v);
  }, expression: "form.published_at" } })], 1)]), _vm.userType === "admin" ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label", attrs: { "for": "establishment" } }, [_vm._v("Sucursal")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "id": "establishment" }, model: { value: _vm.form.establishment_id, callback: function($$v) {
    _vm.$set(_vm.form, "establishment_id", $$v);
  }, expression: "form.establishment_id" } }, _vm._l(_vm.establishments, function(item) {
    return _c("el-option", { key: item.id, attrs: { "value": item.id, "label": item.description } }, [_vm._v(" " + _vm._s(item.description) + " ")]);
  }), 1)], 1)]) : _vm._e()]), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Portada")]), _c("el-radio-group", { staticClass: "mb-2", attrs: { "size": "small" }, model: { value: _vm.form.cover_type, callback: function($$v) {
    _vm.$set(_vm.form, "cover_type", $$v);
  }, expression: "form.cover_type" } }, [_c("el-radio-button", { attrs: { "label": "image" } }, [_c("i", { staticClass: "fa fa-image" }), _vm._v(" Imagen")]), _c("el-radio-button", { attrs: { "label": "video" } }, [_c("i", { staticClass: "fa fa-youtube-play" }), _vm._v(" Video")])], 1), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.cover_type === "image", expression: "form.cover_type === 'image'" }], staticClass: "blog-cover" }, [_c("div", { staticClass: "blog-cover__preview", style: _vm.coverStyle }, [!_vm.coverUrl ? _c("span", { staticClass: "text-muted" }, [_c("i", { staticClass: "fa fa-image" }), _vm._v(" Sin imagen")]) : _vm._e()]), _c("div", { staticClass: "blog-cover__actions" }, [_c("label", { staticClass: "btn btn-sm btn-custom", class: { "disabled": _vm.uploadingImage } }, [_c("i", { staticClass: "fa", class: _vm.uploadingImage ? "fa-spinner fa-spin" : "fa-upload" }), _vm._v(" " + _vm._s(_vm.uploadingImage ? "Subiendo..." : "Subir imagen") + " "), _c("input", { attrs: { "type": "file", "accept": "image/*", "disabled": _vm.uploadingImage, "hidden": "" }, on: { "change": _vm.onPickImage } })]), _vm.coverUrl ? _c("button", { staticClass: "btn btn-sm btn-danger ms-2", attrs: { "type": "button" }, on: { "click": _vm.removeImage } }, [_vm._v(" Quitar ")]) : _vm._e()])]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.cover_type === "video", expression: "form.cover_type === 'video'" }] }, [_c("el-input", { attrs: { "type": "text", "placeholder": "Pega la URL del video (YouTube, Vimeo) o el código <iframe> del embed" }, model: { value: _vm.form.video_url, callback: function($$v) {
    _vm.$set(_vm.form, "video_url", $$v);
  }, expression: "form.video_url" } }, [_c("template", { slot: "prepend" }, [_c("i", { staticClass: "fa fa-link" })])], 2), _c("p", { staticClass: "cover-hint" }, [_vm._v(" Ej: https://www.youtube.com/watch?v=... · https://youtu.be/... · https://vimeo.com/... ")]), _vm.videoEmbedUrl ? _c("div", { staticClass: "video-embed" }, [_c("iframe", { attrs: { "src": _vm.videoEmbedUrl, "frameborder": "0", "allow": "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture", "allowfullscreen": "" } })]) : _vm.form.video_url ? _c("div", { staticClass: "video-embed video-embed--empty" }, [_c("span", { staticClass: "text-muted" }, [_c("i", { staticClass: "fa fa-exclamation-circle" }), _vm._v(" No se pudo reconocer el video. Verifica la URL.")])]) : _vm._e()], 1)], 1), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label", attrs: { "for": "excerpt" } }, [_vm._v("Resumen (extracto)")]), _c("el-input", { class: { "is-invalid": _vm.errors.excerpt }, attrs: { "type": "textarea", "id": "excerpt", "rows": 2, "placeholder": "Breve descripción que se muestra en el listado del blog" }, model: { value: _vm.form.excerpt, callback: function($$v) {
    _vm.$set(_vm.form, "excerpt", $$v);
  }, expression: "form.excerpt" } }), _vm.errors.excerpt ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.excerpt[0]) + " ")]) : _vm._e()], 1), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label", attrs: { "for": "content" } }, [_vm._v("Contenido")]), _c("div", { staticClass: "ckeditor-wrap" }, [_vm.visible && _vm.editorReady ? _c("vue-ckeditor", { key: _vm.editorKey, ref: "editor", attrs: { "editors": _vm.editors, "type": "classic", "config": _vm.editorConfig }, on: { "ready": _vm.applyInitialEditorContent }, model: { value: _vm.form.content, callback: function($$v) {
    _vm.$set(_vm.form, "content", $$v);
  }, expression: "form.content" } }) : _vm._e()], 1), _c("p", { staticClass: "cover-hint" }, [_vm._v(" Usa la barra de herramientas para dar formato: títulos, negritas, listas, enlaces, imágenes, tablas y más. ")])]), _c("div", { staticClass: "form-group" }, [_c("label", [_vm._v("Publicar (mostrar en la web)")]), _c("el-switch", { model: { value: _vm.form.published, callback: function($$v) {
    _vm.$set(_vm.form, "published", $$v);
  }, expression: "form.published" } })], 1), _c("div", { staticClass: "row text-center align-items-center" }, [_c("div", { staticClass: "col-4" }, [_c("el-button", { staticClass: "btn-block second-buton", on: { "click": _vm.onClose } }, [_vm._v("Cancelar")])], 1), _c("div", { staticClass: "col-4" }, [_c("el-button", { staticClass: "btn-block", attrs: { "icon": "el-icon-view" }, on: { "click": _vm.openPreview } }, [_vm._v("Previsualizar")])], 1), _c("div", { staticClass: "col-4" }, [_c("el-button", { staticClass: "btn-block", attrs: { "native-type": "submit", "disabled": _vm.loading, "type": "primary", "loading": _vm.loading } }, [_vm._v("Guardar")])], 1)])])]), _c("el-dialog", { attrs: { "title": "Vista previa", "visible": _vm.previewVisible, "width": "820px", "top": "4vh", "append-to-body": "", "custom-class": "blog-preview-dialog" }, on: { "update:visible": function($event) {
    _vm.previewVisible = $event;
  } } }, [_c("div", { staticClass: "blog-preview" }, [_vm.form.cover_type === "video" && _vm.videoEmbedUrl ? _c("div", { staticClass: "blog-preview__video" }, [_c("iframe", { attrs: { "src": _vm.videoEmbedUrl, "frameborder": "0", "allow": "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture", "allowfullscreen": "" } })]) : _vm.coverUrl ? _c("div", { staticClass: "blog-preview__cover", style: { backgroundImage: `url(${_vm.coverUrl})` } }) : _vm._e(), _c("h1", { staticClass: "blog-preview__title" }, [_vm._v(_vm._s(_vm.form.title || "Título de la entrada"))]), _c("div", { staticClass: "blog-preview__meta" }, [_vm.form.author ? _c("span", [_c("i", { staticClass: "fa fa-user" }), _vm._v(" " + _vm._s(_vm.form.author))]) : _vm._e(), _vm.form.published_at ? _c("span", [_c("i", { staticClass: "fa fa-calendar" }), _vm._v(" " + _vm._s(_vm.formatDate(_vm.form.published_at)))]) : _vm._e()]), _vm.form.excerpt ? _c("p", { staticClass: "blog-preview__lead" }, [_vm._v(_vm._s(_vm.form.excerpt))]) : _vm._e(), _c("div", { staticClass: "blog-preview__content", domProps: { "innerHTML": _vm._s(_vm.form.content || "<p class='text-muted'>Sin contenido todavía.</p>") } })])])], 1);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  "f372debf",
  null,
  null
);
const ModalAddEdit = __component__$1.exports;
const _sfc_main = {
  props: {
    posts: {
      type: Object,
      required: true
    },
    establishments: {
      type: Array,
      required: true
    },
    userType: {
      type: String,
      required: true
    },
    establishmentId: {
      type: Number,
      required: true
    }
  },
  components: {
    ModalAddEdit
  },
  data() {
    return {
      items: [],
      post: null,
      openModalAddEdit: false,
      loading: false,
      searchTimer: null,
      filter: {
        establishment_id: "",
        title: "",
        page: 1
      },
      paginator: {
        size: 1,
        total: 1,
        per_page: 1
      }
    };
  },
  mounted() {
    this.items = this.posts.data;
    this.paginator.size = this.posts.last_page;
    this.paginator.total = this.posts.total;
    this.paginator.per_page = this.posts.per_page;
    this.filter.establishment_id = this.establishmentId;
  },
  methods: {
    onDelete(item) {
      this.$confirm(`¿estás seguro de eliminar la entrada "${item.title}"?`, "Atención", {
        confirmButtonText: "Sí, continuar",
        cancelButtonText: "No, cerrar",
        type: "warning"
      }).then(() => {
        this.$http.delete(`/hotels/blog/${item.id}/delete`).then((response) => {
          this.$message({ type: "success", message: response.data.message });
          this.items = this.items.filter((i) => i.id !== item.id);
        }).catch((error) => {
          this.axiosError(error);
        });
      }).catch();
    },
    onEdit(item) {
      this.post = { ...item };
      this.openModalAddEdit = true;
    },
    onCreate() {
      this.post = null;
      this.openModalAddEdit = true;
    },
    onUpdateItem() {
      this.onFilter();
    },
    onAddItem() {
      this.onFilter();
    },
    onFilter() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(() => {
        this.loading = true;
        const params = this.filter;
        this.$http.get("/hotels/blog", { params }).then((response) => {
          this.items = response.data.posts.data;
          this.paginator.size = response.data.posts.last_page;
          this.paginator.total = response.data.posts.total;
          this.paginator.per_page = response.data.posts.per_page;
        }).finally(() => {
          this.loading = false;
        });
      }, 300);
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/hotels/blog" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-news", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M16 6h3a1 1 0 0 1 1 1v11a2 2 0 0 1 -4 0v-13a1 1 0 0 0 -1 -1h-10a1 1 0 0 0 -1 1v12a3 3 0 0 0 3 3h11" } }), _c("path", { attrs: { "d": "M8 8l4 0" } }), _c("path", { attrs: { "d": "M8 12l4 0" } }), _c("path", { attrs: { "d": "M8 16l4 0" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("div", { staticClass: "btn-group flex-wrap" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": _vm.onCreate } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nueva entrada ")])])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "row" }, [_vm.userType === "admin" ? _c("div", { staticClass: "col-12 col-md-3 mb-3" }, [_c("div", { staticClass: "form-group" }, [_c("select", { directives: [{ name: "model", rawName: "v-model", value: _vm.filter.establishment_id, expression: "filter.establishment_id" }], staticClass: "form-control form-control-default", on: { "change": [function($event) {
    var $$selectedVal = Array.prototype.filter.call($event.target.options, function(o) {
      return o.selected;
    }).map(function(o) {
      var val = "_value" in o ? o._value : o.value;
      return val;
    });
    _vm.$set(_vm.filter, "establishment_id", $event.target.multiple ? $$selectedVal : $$selectedVal[0]);
  }, _vm.onFilter] } }, [_c("option", { attrs: { "value": "" } }, [_vm._v("Todas las sucursales")]), _vm._l(_vm.establishments, function(item) {
    return _c("option", { key: item.id, domProps: { "value": item.id } }, [_vm._v(" " + _vm._s(item.description) + " ")]);
  })], 2)])]) : _vm._e(), _c("div", { staticClass: "col-12 col-md-4 mb-3" }, [_c("div", { staticClass: "form-group" }, [_c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.filter.title, expression: "filter.title" }], staticClass: "form-control form-control-default", attrs: { "type": "text", "placeholder": "Buscar por título..." }, domProps: { "value": _vm.filter.title }, on: { "input": [function($event) {
    if ($event.target.composing)
      return;
    _vm.$set(_vm.filter, "title", $event.target.value);
  }, _vm.onFilter] } })])])]), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(1), _c("tbody", [_vm._l(_vm.items, function(item) {
    return _c("tr", { key: item.id }, [_c("td", [_c("div", { staticStyle: { "position": "relative", "width": "56px" } }, [item.cover_image || item.image_url ? _c("img", { staticStyle: { "width": "56px", "height": "42px", "object-fit": "cover", "border-radius": "5px" }, attrs: { "src": item.cover_image || item.image_url, "alt": "" } }) : _c("span", { staticClass: "text-muted" }, [_c("i", { staticClass: "fa fa-image" })]), item.cover_type === "video" ? _c("i", { staticClass: "fa fa-play-circle", staticStyle: { "position": "absolute", "top": "50%", "left": "50%", "transform": "translate(-50%,-50%)", "color": "#fff", "font-size": "18px", "text-shadow": "0 1px 3px rgba(0,0,0,.6)" } }) : _vm._e()])]), _c("td", [_vm._v(_vm._s(item.title))]), _c("td", [_vm._v(_vm._s(item.author || "—"))]), _c("td", [_vm._v(_vm._s(item.published_at || "—"))]), _c("td", { staticClass: "text-end" }, [item.published ? _c("span", [_vm._v("Sí")]) : _c("span", [_vm._v("No")])]), _c("td", [_vm._v(_vm._s(item.establishment_name))]), _c("td", { staticClass: "text-end" }, [_c("el-button", { staticClass: "me-2 btn-info btn btn-sm", attrs: { "type": "info" }, on: { "click": function($event) {
      return _vm.onEdit(item);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _c("el-button", { staticClass: "btn btn-sm", attrs: { "type": "danger" }, on: { "click": function($event) {
      return _vm.onDelete(item);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])], 1)]);
  }), !_vm.items.length ? _c("tr", [_c("td", { staticClass: "text-center text-muted py-4", attrs: { "colspan": "7" } }, [_vm._v("No hay entradas de blog registradas.")])]) : _vm._e()], 2)])]), _c("div", { staticClass: "text-center" }, [_c("el-pagination", { attrs: { "page-size": _vm.paginator.per_page, "page-count": _vm.paginator.size, "layout": "prev, pager, next", "total": _vm.paginator.total, "current-page": _vm.filter.page }, on: { "update:currentPage": function($event) {
    return _vm.$set(_vm.filter, "page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.filter, "page", $event);
  }, "current-change": _vm.onFilter } })], 1)])]), _c("ModalAddEdit", { attrs: { "visible": _vm.openModalAddEdit, "post": _vm.post, "establishments": _vm.establishments, "user-type": _vm.userType, "establishment-id": _vm.establishmentId }, on: { "update:visible": function($event) {
    _vm.openModalAddEdit = $event;
  }, "onAddItem": _vm.onAddItem, "onUpdateItem": _vm.onUpdateItem } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Blog de la web de reservas")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", { staticStyle: { "width": "64px" } }), _c("th", [_vm._v("Título")]), _c("th", [_vm._v("Autor")]), _c("th", [_vm._v("Publicación")]), _c("th", { staticClass: "text-end" }, [_vm._v("Visible")]), _c("th", [_vm._v("Sucursal")]), _c("th")])]);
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
const List = __component__.exports;
export {
  List as default
};
