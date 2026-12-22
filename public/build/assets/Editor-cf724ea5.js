import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const Editor_vue_vue_type_style_index_0_scoped_e0832607_lang = "";
const _sfc_main = {
  props: {
    establishments: { type: Array, default: () => [] },
    userType: { type: String, default: "user" },
    establishmentId: { type: Number, default: 0 }
  },
  data() {
    return {
      tab: "slider",
      loading: true,
      saving: false,
      form: {},
      colors: [],
      defaultSlides: [],
      landingUrl: null,
      currentEstablishment: this.establishmentId,
      // Fotos incluidas (ver HotelLandingSetting::SLIDE_DESIGNS).
      slideDesigns: [
        "/landing-reservas/images/slides/default-1.jpg",
        "/landing-reservas/images/slides/default-2.jpg",
        "/landing-reservas/images/slides/default-3.jpg",
        "/landing-reservas/images/slides/default-4.jpg"
      ],
      DEF: {
        slide: "/landing-reservas/images/slides/default-1.jpg",
        parallax: "/landing-reservas/images/parallax/1900x911.gif",
        gallery: "/landing-reservas/images/gallery/800x504.gif",
        review: "/landing-reservas/images/reviews/100x100.gif",
        about: "/landing-reservas/images/tab/197x147.gif"
      },
      icons: [
        "fa-calendar-check-o",
        "fa-credit-card",
        "fa-bed",
        "fa-headphones",
        "fa-wifi",
        "fa-coffee",
        "fa-car",
        "fa-map-marker",
        "fa-star",
        "fa-shield",
        "fa-clock-o",
        "fa-cutlery",
        "fa-tv",
        "fa-snowflake-o",
        "fa-suitcase",
        "fa-thumbs-up",
        "fa-heart",
        "fa-key",
        "fa-gift"
      ]
    };
  },
  created() {
    this.load();
  },
  methods: {
    load() {
      this.loading = true;
      const params = this.userType === "admin" ? { establishment_id: this.currentEstablishment } : {};
      this.$http.get("/hotels/landing-settings/data", { params }).then((res) => {
        this.landingUrl = res.data.landing_url;
        this.colors = res.data.colors || [];
        this.defaultSlides = res.data.default_slides || [];
        this.form = this.normalize(res.data.config);
      }).catch((e) => this.axiosError(e)).finally(() => {
        this.loading = false;
      });
    },
    // Convierte la config del servidor a la estructura interna (galería como
    // objetos {image, url} para poder editarla cómodamente).
    normalize(cfg) {
      const galleryUrls = cfg.gallery_urls || [];
      const gallery = (cfg.gallery || []).map((img, i) => ({
        image: img || null,
        url: galleryUrls[i] || null
      }));
      return { ...cfg, gallery };
    },
    bg(url) {
      return url ? { backgroundImage: `url('${url}')` } : {};
    },
    // -------- subida de imágenes --------
    upload(file) {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("type", "image");
      return this.$http.post("/items/upload", fd, { headers: { "Content-Type": "multipart/form-data" } }).then((r) => r.data && r.data.data ? r.data.data : null);
    },
    pickImage(event, target, key) {
      const file = (event.target.files || [])[0];
      if (!file)
        return;
      this.upload(file).then((data) => {
        if (data && data.temp_path) {
          this.$set(target, key, { filename: data.filename, temp_path: data.temp_path });
          this.$set(target, key + "_url", data.temp_image);
        }
      }).catch((e) => this.axiosError(e)).finally(() => {
        event.target.value = "";
      });
    },
    pickGallery(event, cell) {
      const file = (event.target.files || [])[0];
      if (!file)
        return;
      this.upload(file).then((data) => {
        if (data && data.temp_path) {
          cell.image = { filename: data.filename, temp_path: data.temp_path };
          cell.url = data.temp_image;
        }
      }).catch((e) => this.axiosError(e)).finally(() => {
        event.target.value = "";
      });
    },
    clearImage(target, key, fallback) {
      this.$set(target, key, null);
      this.$set(target, key + "_url", fallback);
    },
    // Vuelve a las diapositivas de fábrica (portada + los 4 diseños incluidos).
    restoreDefaultSlides() {
      this.$confirm(
        "Se reemplazarán las diapositivas actuales del slider por las 4 diapositivas incluidas (más la portada de respaldo). El resto de la web no cambia.",
        "Restaurar diapositivas",
        { confirmButtonText: "Restaurar", cancelButtonText: "Cancelar", type: "warning" }
      ).then(() => {
        this.$set(this.form, "slides", JSON.parse(JSON.stringify(this.defaultSlides)));
        this.$message({ type: "success", message: "Diapositivas restauradas. Recuerda guardar los cambios." });
      }).catch(() => {
      });
    },
    // Usa una de las fotos incluidas como imagen de la diapositiva.
    pickDesign(slide, url) {
      this.$set(slide, "image", url);
      this.$set(slide, "image_url", url);
    },
    // -------- añadir / quitar --------
    remove(list, i) {
      list.splice(i, 1);
    },
    addSlide() {
      const design = this.slideDesigns[(this.form.slides.length - 1) % this.slideDesigns.length];
      this.form.slides.push({ image: design, image_url: design, title: "", subtitle: "", button_text: "Ver habitaciones", button_link: "#rooms-results", stars: true });
    },
    addFeature() {
      this.form.features.push({ icon: "fa-star", title: "", text: "", link_text: "Ver más", link: "#" });
    },
    addGallery() {
      this.form.gallery.push({ image: null, url: this.DEF.gallery });
    },
    addTestimonial() {
      this.form.testimonials.push({ name: "", text: "", image: null, image_url: this.DEF.review });
    },
    addAboutTab() {
      this.form.about.tabs.push({ title: "", content: "" });
    },
    colorHex(c) {
      const map = { turquoise: "#1abc9c", blue: "#3498db", green: "#2ecc71", orange: "#e67e22", purple: "#9b59b6", red: "#e74c3c", brown: "#8d6e63", black: "#2c3e50" };
      return map[c] || "#1abc9c";
    },
    colorLabel(c) {
      const map = { turquoise: "Turquesa", blue: "Azul", green: "Verde", orange: "Naranja", purple: "Morado", red: "Rojo", brown: "Marrón", black: "Negro" };
      return map[c] || c;
    },
    // -------- guardar --------
    payload() {
      const c = JSON.parse(JSON.stringify(this.form));
      (c.slides || []).forEach((s) => delete s.image_url);
      (c.testimonials || []).forEach((t) => delete t.image_url);
      if (c.parallax)
        delete c.parallax.image_url;
      if (c.about)
        delete c.about.image_url;
      c.gallery = (this.form.gallery || []).map((g) => g.image || null);
      delete c.gallery_urls;
      return c;
    },
    save() {
      this.saving = true;
      const body = { config: this.payload() };
      if (this.userType === "admin")
        body.establishment_id = this.currentEstablishment;
      this.$http.post("/hotels/landing-settings/update", body).then((res) => {
        this.$message({ type: "success", message: res.data.message || "Web actualizada." });
        this.form = this.normalize(res.data.config);
      }).catch((e) => this.axiosError(e)).finally(() => {
        this.saving = false;
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "landing-settings" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-header d-flex justify-content-between align-items-center flex-wrap" }, [_vm._m(0), _c("div", { staticClass: "ls-toolbar" }, [_vm.userType === "admin" ? _c("el-select", { staticStyle: { "width": "190px" }, attrs: { "size": "small" }, on: { "change": _vm.load }, model: { value: _vm.currentEstablishment, callback: function($$v) {
    _vm.currentEstablishment = $$v;
  }, expression: "currentEstablishment" } }, _vm._l(_vm.establishments, function(e) {
    return _c("el-option", { key: e.id, attrs: { "value": e.id, "label": e.description } }, [_vm._v(_vm._s(e.description))]);
  }), 1) : _vm._e(), _vm.landingUrl ? _c("a", { staticClass: "btn btn-sm btn-default", attrs: { "href": _vm.landingUrl, "target": "_blank" } }, [_c("i", { staticClass: "fa fa-external-link" }), _vm._v(" Ver web ")]) : _vm._e(), _c("el-button", { attrs: { "type": "primary", "size": "small", "loading": _vm.saving }, on: { "click": _vm.save } }, [_c("i", { staticClass: "fa fa-save" }), _vm._v(" Guardar cambios ")])], 1)]), _c("div", { staticClass: "card-body" }, [_vm.loading ? _c("div", { staticClass: "text-center text-muted", staticStyle: { "padding": "60px 0" } }, [_c("i", { staticClass: "fa fa-spinner fa-spin fa-2x" }), _c("p", { staticStyle: { "margin-top": "12px" } }, [_vm._v("Cargando configuración…")])]) : _c("el-tabs", { attrs: { "type": "border-card" }, model: { value: _vm.tab, callback: function($$v) {
    _vm.tab = $$v;
  }, expression: "tab" } }, [_c("el-tab-pane", { attrs: { "label": "Slider", "name": "slider" } }, [_c("p", { staticClass: "text-muted" }, [_vm._v(" Diapositivas del banner principal. "), _c("b", [_vm._v("Recomendado 1920×1080 px")]), _vm._v(" (proporción 16:9). "), _c("br"), _c("small", [_vm._v(" El banner ocupa casi toda la pantalla, así que necesita una imagen alta. Deja el motivo principal hacia el centro: en pantallas anchas se recorta un poco arriba y abajo. Cada diapositiva trae una "), _c("b", [_vm._v("foto incluida")]), _vm._v("; súbele la del hotel o tu banner de temporada cuando lo tengas y se reemplaza al instante. ")])]), _vm._l(_vm.form.slides, function(slide, i) {
    return _c("div", { key: "slide" + i, staticClass: "ls-item" }, [_c("div", { staticClass: "ls-slide-head" }, [_c("span", { staticClass: "ls-badge", class: { "ls-badge--cover": i === 0 } }, [_vm._v(" " + _vm._s(i === 0 ? "Portada" : "Diapositiva " + i) + " ")]), i === 0 ? _c("small", { staticClass: "text-muted" }, [_vm._v(" Entrada animada con el nombre del hotel (cielo + edificio). "), _c("b", [_vm._v("Sólo se muestra si no hay ninguna diapositiva")]), _vm._v("; con diapositivas, el banner arranca directamente con ellas. ")]) : _vm._e(), i > 0 ? _c("button", { staticClass: "btn btn-xs btn-danger ls-slide-del", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.remove(_vm.form.slides, i);
    } } }, [_c("i", { staticClass: "fa fa-trash" }), _vm._v(" Eliminar ")]) : _vm._e()]), _c("div", { staticClass: "row" }, [i > 0 ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "ls-img", style: _vm.bg(slide.image_url) }, [!slide.image_url ? _c("span", { staticClass: "ls-img__empty" }, [_c("i", { staticClass: "fa fa-image" })]) : _vm._e()]), _c("div", { staticClass: "ls-img__actions" }, [_c("label", { staticClass: "btn btn-xs btn-custom" }, [_c("i", { staticClass: "fa fa-upload" }), _vm._v(" Subir imagen "), _c("input", { attrs: { "type": "file", "accept": "image/*", "hidden": "" }, on: { "change": function($event) {
      return _vm.pickImage($event, slide, "image");
    } } })]), slide.image ? _c("button", { staticClass: "btn btn-xs btn-danger", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.clearImage(slide, "image", _vm.DEF.slide);
    } } }, [_vm._v("Quitar")]) : _vm._e()]), _c("div", { staticClass: "ls-designs" }, [_c("span", { staticClass: "ls-designs__label" }, [_vm._v("Fotos incluidas")]), _c("div", { staticClass: "ls-designs__row" }, _vm._l(_vm.slideDesigns, function(d, di) {
      return _c("button", { key: "d" + di, staticClass: "ls-design", class: { "is-active": slide.image === d }, style: _vm.bg(d), attrs: { "type": "button", "title": "Usar la foto incluida " + (di + 1) }, on: { "click": function($event) {
        return _vm.pickDesign(slide, d);
      } } });
    }), 0)])]) : _vm._e(), _c("div", { class: i > 0 ? "col-md-8" : "col-md-12" }, [i > 0 ? [_c("div", { staticClass: "form-group" }, [_c("label", [_vm._v("Título")]), _c("el-input", { attrs: { "placeholder": "Ej: Bienvenido (vacío = nombre del hotel)" }, model: { value: slide.title, callback: function($$v) {
      _vm.$set(slide, "title", $$v);
    }, expression: "slide.title" } })], 1), _c("div", { staticClass: "form-group" }, [_c("label", [_vm._v("Subtítulo")]), _c("el-input", { model: { value: slide.subtitle, callback: function($$v) {
      _vm.$set(slide, "subtitle", $$v);
    }, expression: "slide.subtitle" } })], 1)] : _vm._e(), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6 form-group" }, [_c("label", [_vm._v("Texto del botón")]), _c("el-input", { attrs: { "placeholder": "Vacío = sin botón" }, model: { value: slide.button_text, callback: function($$v) {
      _vm.$set(slide, "button_text", $$v);
    }, expression: "slide.button_text" } })], 1), _c("div", { staticClass: "col-md-6 form-group" }, [_c("label", [_vm._v("Enlace del botón")]), _c("el-input", { attrs: { "placeholder": "#rooms-results" }, model: { value: slide.button_link, callback: function($$v) {
      _vm.$set(slide, "button_link", $$v);
    }, expression: "slide.button_link" } })], 1)]), i > 0 ? _c("div", { staticClass: "ls-row-flex" }, [_c("el-switch", { attrs: { "active-text": "Mostrar estrellas" }, model: { value: slide.stars, callback: function($$v) {
      _vm.$set(slide, "stars", $$v);
    }, expression: "slide.stars" } })], 1) : _vm._e()], 2)])]);
  }), _c("div", { staticClass: "ls-row-flex" }, [_c("el-button", { attrs: { "size": "small" }, on: { "click": _vm.addSlide } }, [_c("i", { staticClass: "fa fa-plus" }), _vm._v(" Añadir diapositiva")]), _vm.defaultSlides.length ? _c("el-button", { attrs: { "size": "small" }, on: { "click": _vm.restoreDefaultSlides } }, [_c("i", { staticClass: "fa fa-magic" }), _vm._v(" Restaurar las diapositivas incluidas ")]) : _vm._e()], 1)], 2), _c("el-tab-pane", { attrs: { "label": "Ventajas", "name": "features" } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8 form-group" }, [_c("label", [_vm._v("Título de la sección")]), _c("el-input", { model: { value: _vm.form.features_heading, callback: function($$v) {
    _vm.$set(_vm.form, "features_heading", $$v);
  }, expression: "form.features_heading" } })], 1), _c("div", { staticClass: "col-md-4 form-group" }, [_c("label", [_vm._v("Mostrar sección")]), _c("br"), _c("el-switch", { model: { value: _vm.form.show_features, callback: function($$v) {
    _vm.$set(_vm.form, "show_features", $$v);
  }, expression: "form.show_features" } })], 1)]), _vm._l(_vm.form.features, function(f, i) {
    return _c("div", { key: "f" + i, staticClass: "ls-item" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-3 form-group" }, [_c("label", [_vm._v("Icono")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "filterable": "" }, model: { value: f.icon, callback: function($$v) {
      _vm.$set(f, "icon", $$v);
    }, expression: "f.icon" } }, _vm._l(_vm.icons, function(ic) {
      return _c("el-option", { key: ic, attrs: { "value": ic, "label": ic } }, [_c("i", { staticClass: "fa", class: ic }), _vm._v(" " + _vm._s(ic) + " ")]);
    }), 1)], 1), _c("div", { staticClass: "col-md-9 form-group" }, [_c("label", [_vm._v("Título")]), _c("el-input", { model: { value: f.title, callback: function($$v) {
      _vm.$set(f, "title", $$v);
    }, expression: "f.title" } })], 1)]), _c("div", { staticClass: "form-group" }, [_c("label", [_vm._v("Descripción")]), _c("el-input", { attrs: { "type": "textarea", "rows": 2 }, model: { value: f.text, callback: function($$v) {
      _vm.$set(f, "text", $$v);
    }, expression: "f.text" } })], 1), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-5 form-group" }, [_c("label", [_vm._v("Texto del enlace")]), _c("el-input", { model: { value: f.link_text, callback: function($$v) {
      _vm.$set(f, "link_text", $$v);
    }, expression: "f.link_text" } })], 1), _c("div", { staticClass: "col-md-5 form-group" }, [_c("label", [_vm._v("Enlace")]), _c("el-input", { model: { value: f.link, callback: function($$v) {
      _vm.$set(f, "link", $$v);
    }, expression: "f.link" } })], 1), _c("div", { staticClass: "col-md-2 form-group", staticStyle: { "padding-top": "28px" } }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-block", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.remove(_vm.form.features, i);
    } } }, [_c("i", { staticClass: "fa fa-trash" })])])])]);
  }), _c("el-button", { attrs: { "size": "small" }, on: { "click": _vm.addFeature } }, [_c("i", { staticClass: "fa fa-plus" }), _vm._v(" Añadir ventaja")])], 2), _c("el-tab-pane", { attrs: { "label": "Galería", "name": "gallery" } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8 form-group" }, [_c("label", [_vm._v("Título de la sección")]), _c("el-input", { model: { value: _vm.form.gallery_heading, callback: function($$v) {
    _vm.$set(_vm.form, "gallery_heading", $$v);
  }, expression: "form.gallery_heading" } })], 1), _c("div", { staticClass: "col-md-4 form-group" }, [_c("label", [_vm._v("Mostrar sección")]), _c("br"), _c("el-switch", { model: { value: _vm.form.show_gallery, callback: function($$v) {
    _vm.$set(_vm.form, "show_gallery", $$v);
  }, expression: "form.show_gallery" } })], 1)]), _c("p", { staticClass: "text-muted" }, [_vm._v("Imágenes del carrusel de galería. Recomendado 800×504 px.")]), _c("div", { staticClass: "ls-gallery" }, _vm._l(_vm.form.gallery, function(g, i) {
    return _c("div", { key: "g" + i, staticClass: "ls-gallery__cell" }, [_c("div", { staticClass: "ls-img", style: _vm.bg(g.url) }, [!g.url ? _c("span", { staticClass: "ls-img__empty" }, [_c("i", { staticClass: "fa fa-image" })]) : _vm._e()]), _c("div", { staticClass: "ls-img__actions" }, [_c("label", { staticClass: "btn btn-xs btn-custom" }, [_c("i", { staticClass: "fa fa-upload" }), _c("input", { attrs: { "type": "file", "accept": "image/*", "hidden": "" }, on: { "change": function($event) {
      return _vm.pickGallery($event, g);
    } } })]), _c("button", { staticClass: "btn btn-xs btn-danger", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.remove(_vm.form.gallery, i);
    } } }, [_c("i", { staticClass: "fa fa-trash" })])])]);
  }), 0), _c("el-button", { attrs: { "size": "small" }, on: { "click": _vm.addGallery } }, [_c("i", { staticClass: "fa fa-plus" }), _vm._v(" Añadir imagen")])], 1), _c("el-tab-pane", { attrs: { "label": "Testimonios", "name": "testimonials" } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8 form-group" }, [_c("label", [_vm._v("Título de la sección")]), _c("el-input", { model: { value: _vm.form.testimonials_heading, callback: function($$v) {
    _vm.$set(_vm.form, "testimonials_heading", $$v);
  }, expression: "form.testimonials_heading" } })], 1), _c("div", { staticClass: "col-md-4 form-group" }, [_c("label", [_vm._v("Mostrar sección")]), _c("br"), _c("el-switch", { model: { value: _vm.form.show_testimonials, callback: function($$v) {
    _vm.$set(_vm.form, "show_testimonials", $$v);
  }, expression: "form.show_testimonials" } })], 1)]), _vm._l(_vm.form.testimonials, function(t, i) {
    return _c("div", { key: "t" + i, staticClass: "ls-item" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "ls-img ls-img--round", style: _vm.bg(t.image_url) }, [!t.image_url ? _c("span", { staticClass: "ls-img__empty" }, [_c("i", { staticClass: "fa fa-user" })]) : _vm._e()]), _c("div", { staticClass: "ls-img__actions" }, [_c("label", { staticClass: "btn btn-xs btn-custom" }, [_c("i", { staticClass: "fa fa-upload" }), _vm._v(" Foto "), _c("input", { attrs: { "type": "file", "accept": "image/*", "hidden": "" }, on: { "change": function($event) {
      return _vm.pickImage($event, t, "image");
    } } })]), t.image ? _c("button", { staticClass: "btn btn-xs btn-danger", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.clearImage(t, "image", _vm.DEF.review);
    } } }, [_vm._v("Quitar")]) : _vm._e()])]), _c("div", { staticClass: "col-md-9" }, [_c("div", { staticClass: "form-group" }, [_c("label", [_vm._v("Comentario")]), _c("el-input", { attrs: { "type": "textarea", "rows": 2 }, model: { value: t.text, callback: function($$v) {
      _vm.$set(t, "text", $$v);
    }, expression: "t.text" } })], 1), _c("div", { staticClass: "ls-row-flex" }, [_c("el-input", { attrs: { "placeholder": "Nombre y habitación (Ej: María G., Doble)" }, model: { value: t.name, callback: function($$v) {
      _vm.$set(t, "name", $$v);
    }, expression: "t.name" } }), _c("button", { staticClass: "btn btn-xs btn-danger", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.remove(_vm.form.testimonials, i);
    } } }, [_c("i", { staticClass: "fa fa-trash" })])], 1)])])]);
  }), _c("el-button", { attrs: { "size": "small" }, on: { "click": _vm.addTestimonial } }, [_c("i", { staticClass: "fa fa-plus" }), _vm._v(" Añadir testimonio")])], 2), _c("el-tab-pane", { attrs: { "label": "Banner destacado", "name": "parallax" } }, [_c("div", { staticClass: "form-group" }, [_c("label", [_vm._v("Mostrar sección")]), _c("br"), _c("el-switch", { model: { value: _vm.form.show_parallax, callback: function($$v) {
    _vm.$set(_vm.form, "show_parallax", $$v);
  }, expression: "form.show_parallax" } })], 1), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-5" }, [_c("div", { staticClass: "ls-img ls-img--wide", style: _vm.bg(_vm.form.parallax.image_url) }, [!_vm.form.parallax.image_url ? _c("span", { staticClass: "ls-img__empty" }, [_c("i", { staticClass: "fa fa-image" })]) : _vm._e()]), _c("div", { staticClass: "ls-img__actions" }, [_c("label", { staticClass: "btn btn-xs btn-custom" }, [_c("i", { staticClass: "fa fa-upload" }), _vm._v(" Imagen de fondo "), _c("input", { attrs: { "type": "file", "accept": "image/*", "hidden": "" }, on: { "change": function($event) {
    return _vm.pickImage($event, _vm.form.parallax, "image");
  } } })]), _vm.form.parallax.image ? _c("button", { staticClass: "btn btn-xs btn-danger", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clearImage(_vm.form.parallax, "image", _vm.DEF.parallax);
  } } }, [_vm._v("Quitar")]) : _vm._e()]), _c("small", { staticClass: "text-muted" }, [_vm._v("Recomendado 1900×911 px.")])]), _c("div", { staticClass: "col-md-7" }, [_c("div", { staticClass: "form-group" }, [_c("label", [_vm._v("Texto")]), _c("el-input", { model: { value: _vm.form.parallax.text, callback: function($$v) {
    _vm.$set(_vm.form.parallax, "text", $$v);
  }, expression: "form.parallax.text" } })], 1), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6 form-group" }, [_c("label", [_vm._v("Texto del botón")]), _c("el-input", { model: { value: _vm.form.parallax.button_text, callback: function($$v) {
    _vm.$set(_vm.form.parallax, "button_text", $$v);
  }, expression: "form.parallax.button_text" } })], 1), _c("div", { staticClass: "col-md-6 form-group" }, [_c("label", [_vm._v("Enlace del botón")]), _c("el-input", { model: { value: _vm.form.parallax.button_link, callback: function($$v) {
    _vm.$set(_vm.form.parallax, "button_link", $$v);
  }, expression: "form.parallax.button_link" } })], 1)])])])]), _c("el-tab-pane", { attrs: { "label": "Sobre el hotel", "name": "about" } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8 form-group" }, [_c("label", [_vm._v("Título de la sección")]), _c("el-input", { model: { value: _vm.form.about_heading, callback: function($$v) {
    _vm.$set(_vm.form, "about_heading", $$v);
  }, expression: "form.about_heading" } })], 1), _c("div", { staticClass: "col-md-4 form-group" }, [_c("label", [_vm._v("Mostrar sección")]), _c("br"), _c("el-switch", { model: { value: _vm.form.show_about, callback: function($$v) {
    _vm.$set(_vm.form, "show_about", $$v);
  }, expression: "form.show_about" } })], 1)]), _c("div", { staticClass: "form-group" }, [_c("div", { staticClass: "ls-img ls-img--wide", staticStyle: { "max-width": "260px" }, style: _vm.bg(_vm.form.about.image_url) }, [!_vm.form.about.image_url ? _c("span", { staticClass: "ls-img__empty" }, [_c("i", { staticClass: "fa fa-image" })]) : _vm._e()]), _c("div", { staticClass: "ls-img__actions" }, [_c("label", { staticClass: "btn btn-xs btn-custom" }, [_c("i", { staticClass: "fa fa-upload" }), _vm._v(" Imagen "), _c("input", { attrs: { "type": "file", "accept": "image/*", "hidden": "" }, on: { "change": function($event) {
    return _vm.pickImage($event, _vm.form.about, "image");
  } } })]), _vm.form.about.image ? _c("button", { staticClass: "btn btn-xs btn-danger", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clearImage(_vm.form.about, "image", _vm.DEF.about);
  } } }, [_vm._v("Quitar")]) : _vm._e()])]), _vm._l(_vm.form.about.tabs, function(t, i) {
    return _c("div", { key: "ab" + i, staticClass: "ls-item" }, [_c("div", { staticClass: "ls-row-flex" }, [_c("el-input", { staticStyle: { "max-width": "260px" }, attrs: { "placeholder": "Título de la pestaña" }, model: { value: t.title, callback: function($$v) {
      _vm.$set(t, "title", $$v);
    }, expression: "t.title" } }), _c("button", { staticClass: "btn btn-xs btn-danger", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.remove(_vm.form.about.tabs, i);
    } } }, [_c("i", { staticClass: "fa fa-trash" })])], 1), _c("div", { staticClass: "form-group", staticStyle: { "margin-top": "8px" } }, [_c("el-input", { attrs: { "type": "textarea", "rows": 3 }, model: { value: t.content, callback: function($$v) {
      _vm.$set(t, "content", $$v);
    }, expression: "t.content" } })], 1)]);
  }), _c("el-button", { attrs: { "size": "small" }, on: { "click": _vm.addAboutTab } }, [_c("i", { staticClass: "fa fa-plus" }), _vm._v(" Añadir pestaña")])], 2), _c("el-tab-pane", { attrs: { "label": "Textos y apariencia", "name": "general" } }, [_c("h6", { staticClass: "ls-subtitle" }, [_vm._v("Visibilidad en la web")]), _c("div", { staticClass: "ls-branch-toggle", class: { "ls-branch-toggle--off": !_vm.form.web_enabled } }, [_c("div", [_c("strong", [_vm._v("Mostrar esta sucursal en la web")]), _c("p", { staticClass: "text-muted", staticStyle: { "margin": "2px 0 0" } }, [_vm._v(" Si la desactivas, esta sucursal no aparecerá en el selector de la web y no se mostrarán sus habitaciones ni su blog al público. ")])]), _c("el-switch", { attrs: { "active-color": "#13ce66", "inactive-color": "#e74c3c" }, model: { value: _vm.form.web_enabled, callback: function($$v) {
    _vm.$set(_vm.form, "web_enabled", $$v);
  }, expression: "form.web_enabled" } })], 1), !_vm.form.web_enabled ? _c("div", { staticClass: "alert alert-warning", staticStyle: { "margin-top": "10px" } }, [_c("i", { staticClass: "fa fa-eye-slash" }), _vm._v(" Esta sucursal está "), _c("strong", [_vm._v("oculta")]), _vm._v(" en la web pública. ")]) : _vm._e(), _c("h6", { staticClass: "ls-subtitle" }, [_vm._v("Sección de habitaciones")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6 form-group" }, [_c("label", [_vm._v("Título")]), _c("el-input", { model: { value: _vm.form.rooms_heading, callback: function($$v) {
    _vm.$set(_vm.form, "rooms_heading", $$v);
  }, expression: "form.rooms_heading" } })], 1), _c("div", { staticClass: "col-md-6 form-group" }, [_c("label", [_vm._v("Subtítulo")]), _c("el-input", { model: { value: _vm.form.rooms_subheading, callback: function($$v) {
    _vm.$set(_vm.form, "rooms_subheading", $$v);
  }, expression: "form.rooms_subheading" } })], 1)]), _c("h6", { staticClass: "ls-subtitle" }, [_vm._v("Llamada a la acción (final)")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8 form-group" }, [_c("label", [_vm._v("Texto")]), _c("el-input", { model: { value: _vm.form.cta_text, callback: function($$v) {
    _vm.$set(_vm.form, "cta_text", $$v);
  }, expression: "form.cta_text" } })], 1), _c("div", { staticClass: "col-md-2 form-group" }, [_c("label", [_vm._v("Botón")]), _c("el-input", { model: { value: _vm.form.cta_button, callback: function($$v) {
    _vm.$set(_vm.form, "cta_button", $$v);
  }, expression: "form.cta_button" } })], 1), _c("div", { staticClass: "col-md-2 form-group" }, [_c("label", [_vm._v("Mostrar")]), _c("br"), _c("el-switch", { model: { value: _vm.form.show_cta, callback: function($$v) {
    _vm.$set(_vm.form, "show_cta", $$v);
  }, expression: "form.show_cta" } })], 1)]), _c("h6", { staticClass: "ls-subtitle" }, [_vm._v("Apariencia")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4 form-group" }, [_c("label", [_vm._v("Color del tema")]), _c("el-select", { staticStyle: { "width": "100%" }, model: { value: _vm.form.color, callback: function($$v) {
    _vm.$set(_vm.form, "color", $$v);
  }, expression: "form.color" } }, _vm._l(_vm.colors, function(c) {
    return _c("el-option", { key: c, attrs: { "value": c, "label": _vm.colorLabel(c) } }, [_c("span", { staticClass: "ls-color-dot", style: { background: _vm.colorHex(c) } }), _vm._v(" " + _vm._s(_vm.colorLabel(c)) + " ")]);
  }), 1)], 1)])])], 1)], 1)])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("h5", { staticClass: "mb-0" }, [_c("i", { staticClass: "fa fa-globe" }), _vm._v(" Personalizar web de reservas")]), _c("small", { staticClass: "text-muted" }, [_vm._v("Configura el slider, la galería, los textos y todo lo que ven tus clientes.")])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "e0832607",
  null,
  null
);
const Editor = __component__.exports;
export {
  Editor as default
};
