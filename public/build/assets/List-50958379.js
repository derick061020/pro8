import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { M as ModalRoomRates } from "./RoomRates-76aba324.js";
const AddEdit_vue_vue_type_style_index_0_scoped_4ded2e2d_lang = "";
const _sfc_main$1 = {
  props: {
    visible: {
      type: Boolean,
      required: true,
      default: false
    },
    room: {
      type: Object,
      required: false,
      default: {}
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
      categories: [],
      floors: [],
      form: {},
      title: "",
      errors: {},
      loading: false,
      uploadingImage: false,
      amenitySuggestions: [
        "Wi-Fi gratis",
        "TV cable",
        "Smart TV",
        "Aire acondicionado",
        "Calefacción",
        "Agua caliente",
        "Frigobar",
        "Caja fuerte",
        "Desayuno incluido",
        "Baño privado",
        "Balcón",
        "Vista al mar",
        "Escritorio",
        "Secadora de cabello",
        "Servicio a la habitación",
        "Jacuzzi",
        "Estacionamiento"
      ]
    };
  },
  methods: {
    buildPayload() {
      return {
        ...this.form,
        amenities: this.form.amenities || [],
        // Sólo enviamos filename + temp_path; las existentes ya tienen filename.
        images: (this.form.images || []).map((img) => ({
          filename: img.filename,
          temp_path: img.temp_path || null
        }))
      };
    },
    onUpdate() {
      this.loading = true;
      this.$http.put(`/hotels/rooms/${this.room.id}/update`, this.buildPayload()).then((response) => {
        this.$emit("onUpdateItem", response.data.data);
        this.onClose();
      }).finally(() => {
        this.loading = false;
        this.errors = {};
      }).catch((error) => {
        this.axiosError(error);
      });
    },
    onStore() {
      this.loading = true;
      const payload = {
        account_id: null,
        attributes: [],
        brand_id: null,
        calculate_quantity: false,
        category_id: null,
        currency_type_id: "PEN",
        date_of_due: null,
        description: "Habitación " + this.form.name,
        has_igv: true,
        has_isc: false,
        has_perception: false,
        has_plastic_bag_taxes: false,
        id: null,
        image: null,
        image_url: null,
        internal_id: null,
        is_set: false,
        item_code: null,
        item_code_gs1: null,
        item_type_id: "01",
        item_unit_types: [],
        line: null,
        lot_code: null,
        lots: [],
        lots_enabled: false,
        name: "Habitación " + this.form.name,
        percentage_isc: 0,
        percentage_of_profit: 0,
        percentage_perception: 0,
        purchase_affectation_igv_type_id: "10",
        purchase_has_igv: false,
        purchase_unit_price: 0,
        sale_affectation_igv_type_id: "10",
        sale_unit_price: "20",
        second_name: "Habitación " + this.form.name,
        series_enabled: false,
        stock: 0,
        stock_min: 1,
        suggested_price: 0,
        system_isc_type_id: null,
        temp_path: null,
        unit_type_id: "ZZ",
        web_platform_id: null
      };
      this.$http.post("/items", payload).then((response) => {
        this.form.item_id = response.data.id;
        this.$http.post("/hotels/rooms/store", this.buildPayload()).then((response2) => {
          this.$emit("onAddItem", response2.data.data);
          this.onClose();
        }).finally(() => {
          this.loading = false;
          this.errors = {};
        }).catch((error) => {
          this.axiosError(error);
        });
      }).catch((error) => this.axiosError(error)).finally(() => this.loading = false);
    },
    onSubmit() {
      if (this.room) {
        this.onUpdate();
      } else {
        this.onStore();
      }
    },
    onPickImages(event) {
      const files = Array.from(event.target.files || []);
      if (!files.length)
        return;
      this.uploadingImage = true;
      const uploads = files.map((file) => {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("type", "image");
        return this.$http.post("/items/upload", fd, {
          headers: { "Content-Type": "multipart/form-data" }
        }).then((response) => {
          const data = response.data && response.data.data ? response.data.data : null;
          if (data && data.temp_path) {
            this.form.images.push({
              filename: data.filename,
              temp_path: data.temp_path,
              url: data.temp_image
            });
          }
        });
      });
      Promise.all(uploads).catch((error) => this.axiosError(error)).finally(() => {
        this.uploadingImage = false;
        event.target.value = "";
      });
    },
    removeImage(idx) {
      this.form.images.splice(idx, 1);
    },
    onClose() {
      this.$emit("update:visible", false);
    },
    onCreate() {
      if (this.room) {
        this.form = {
          ...this.room,
          featured: !!this.room.featured,
          web_visible: this.room.web_visible === void 0 ? true : !!this.room.web_visible,
          capacity: this.room.capacity || void 0,
          size: this.room.size || void 0,
          web_price: this.room.web_price ? Number(this.room.web_price) : void 0,
          amenities: Array.isArray(this.room.amenities) ? [...this.room.amenities] : [],
          images: this.buildExistingImages(this.room)
        };
        this.title = "Editar habitación";
      } else {
        this.title = "Crear habitación";
        this.form = {
          active: true,
          featured: false,
          web_visible: true,
          establishment_id: this.establishmentId,
          amenities: [],
          images: []
        };
      }
      this.getTables(this.form.establishment_id || this.establishmentId);
    },
    buildExistingImages(room) {
      const names = Array.isArray(room.images) ? room.images : [];
      const urls = Array.isArray(room.image_urls) ? room.image_urls : [];
      return names.map((filename, i) => ({
        filename,
        temp_path: null,
        url: urls[i] || filename
      }));
    },
    getTables(establishment_id) {
      this.$http.get(`/hotels/rooms/tables/${establishment_id}`).then((response) => {
        this.floors = response.data.floors;
        this.categories = response.data.categories;
      });
    },
    onChangeEstablishment(id) {
      this.getTables(id);
      this.form.hotel_floor_id = "";
      this.form.hotel_category_id = "";
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.visible, "width": "640px", "top": "6vh" }, on: { "close": _vm.onClose, "open": _vm.onCreate } }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.onSubmit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "row form-body" }, [_c("div", { staticClass: "col-12 form-group mb-0" }, [_c("label", { staticClass: "control-label", attrs: { "for": "name" } }, [_vm._v("Nombre de la habitación")]), _c("el-input", { class: { "is-invalid": _vm.errors.name }, attrs: { "type": "text", "id": "name" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.name[0]) + " ")]) : _vm._e()], 1), _vm.userType === "admin" ? _c("div", { staticClass: "col-12 form-group mb-0" }, [_c("label", { staticClass: "control-label", attrs: { "for": "establishment" } }, [_vm._v("Sucursal")]), _c("el-select", { class: { "is-invalid": _vm.errors.establishment_id }, attrs: { "type": "text", "id": "establishment" }, on: { "change": function($event) {
    return _vm.onChangeEstablishment(_vm.form.establishment_id);
  } }, model: { value: _vm.form.establishment_id, callback: function($$v) {
    _vm.$set(_vm.form, "establishment_id", $$v);
  }, expression: "form.establishment_id" } }, _vm._l(_vm.establishments, function(item) {
    return _c("el-option", { key: item.id, attrs: { "value": item.id, "label": item.description } }, [_vm._v(" " + _vm._s(item.description) + " ")]);
  }), 1), _vm.errors.establishment_id ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.establishment_id[0]) + " ")]) : _vm._e()], 1) : _vm._e(), _c("div", { staticClass: "col-6 form-group mb-0" }, [_c("label", { staticClass: "control-label", attrs: { "for": "category" } }, [_vm._v("Categoría")]), _c("el-select", { class: { "is-invalid": _vm.errors.hotel_category_id }, attrs: { "type": "text", "id": "category" }, model: { value: _vm.form.hotel_category_id, callback: function($$v) {
    _vm.$set(_vm.form, "hotel_category_id", $$v);
  }, expression: "form.hotel_category_id" } }, _vm._l(_vm.categories, function(cat) {
    return _c("el-option", { key: cat.id, attrs: { "value": cat.id, "label": cat.description } }, [_vm._v(" " + _vm._s(cat.description) + " ")]);
  }), 1), _vm.errors.hotel_category_id ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.hotel_category_id[0]) + " ")]) : _vm._e()], 1), _c("div", { staticClass: "col-6 form-group mb-0" }, [_c("label", { staticClass: "control-label", attrs: { "for": "floor" } }, [_vm._v("Ubicación")]), _c("el-select", { class: { "is-invalid": _vm.errors.hotel_floor_id }, attrs: { "type": "text", "id": "floor" }, model: { value: _vm.form.hotel_floor_id, callback: function($$v) {
    _vm.$set(_vm.form, "hotel_floor_id", $$v);
  }, expression: "form.hotel_floor_id" } }, _vm._l(_vm.floors, function(flo) {
    return _c("el-option", { key: flo.id, attrs: { "value": flo.id, "label": flo.description } }, [_vm._v(" " + _vm._s(flo.description) + " ")]);
  }), 1), _vm.errors.hotel_floor_id ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.hotel_floor_id[0]) + " ")]) : _vm._e()], 1), _c("div", { staticClass: "col-12 form-group" }, [_c("label", { staticClass: "control-label", attrs: { "for": "description" } }, [_vm._v("Detalles")]), _c("el-input", { class: { "is-invalid": _vm.errors.description }, attrs: { "rows": "3", "type": "textarea", "id": "description" }, model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } }), _vm.errors.description ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.description[0]) + " ")]) : _vm._e()], 1), _c("div", { staticClass: "col-12 mt-2 mb-2" }, [_c("h6", { staticClass: "font-weight-bold text-primary", staticStyle: { "border-bottom": "1px solid #eee", "padding-bottom": "6px" } }, [_c("i", { staticClass: "fa fa-globe" }), _vm._v(" Información para la web de reservas ")]), _c("small", { staticClass: "text-muted" }, [_vm._v("Estos datos se muestran a tus clientes en la web pública de reservas.")])]), _c("div", { staticClass: "col-12 form-group mb-2" }, [_c("label", { staticClass: "control-label", attrs: { "for": "short_description" } }, [_vm._v("Resumen corto")]), _c("el-input", { attrs: { "type": "text", "id": "short_description", "maxlength": "255", "show-word-limit": "", "placeholder": "Ej: Habitación matrimonial con vista al mar y balcón privado" }, model: { value: _vm.form.short_description, callback: function($$v) {
    _vm.$set(_vm.form, "short_description", $$v);
  }, expression: "form.short_description" } })], 1), _c("div", { staticClass: "col-4 form-group mb-2" }, [_c("label", { staticClass: "control-label", attrs: { "for": "capacity" } }, [_vm._v("Capacidad (huéspedes)")]), _c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "id": "capacity", "min": 1, "max": 50, "controls-position": "right" }, model: { value: _vm.form.capacity, callback: function($$v) {
    _vm.$set(_vm.form, "capacity", $$v);
  }, expression: "form.capacity" } })], 1), _c("div", { staticClass: "col-4 form-group mb-2" }, [_c("label", { staticClass: "control-label", attrs: { "for": "beds" } }, [_vm._v("Camas")]), _c("el-input", { attrs: { "type": "text", "id": "beds", "placeholder": "Ej: 1 cama queen" }, model: { value: _vm.form.beds, callback: function($$v) {
    _vm.$set(_vm.form, "beds", $$v);
  }, expression: "form.beds" } })], 1), _c("div", { staticClass: "col-4 form-group mb-2" }, [_c("label", { staticClass: "control-label", attrs: { "for": "size" } }, [_vm._v("Tamaño (m²)")]), _c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "id": "size", "min": 1, "max": 9999, "controls-position": "right" }, model: { value: _vm.form.size, callback: function($$v) {
    _vm.$set(_vm.form, "size", $$v);
  }, expression: "form.size" } })], 1), _c("div", { staticClass: "col-6 form-group mb-2" }, [_c("label", { staticClass: "control-label", attrs: { "for": "web_price" } }, [_vm._v("Precio personalizado para la web (por noche)")]), _c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "id": "web_price", "min": 0, "precision": 2, "step": 1, "controls-position": "right", "placeholder": "Ej: 120.00" }, model: { value: _vm.form.web_price, callback: function($$v) {
    _vm.$set(_vm.form, "web_price", $$v);
  }, expression: "form.web_price" } }), _c("small", { staticClass: "text-muted" }, [_vm._v("Opcional. Si lo defines, este precio reemplaza al de las tarifas en la web de reservas. Déjalo en 0 o vacío para usar la tarifa más baja.")])], 1), _c("div", { staticClass: "col-12 form-group mb-2" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Amenidades / Servicios")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "multiple": "", "filterable": "", "allow-create": "", "default-first-option": "", "placeholder": "Escribe y presiona Enter para agregar (Wi-Fi, TV, Aire acondicionado...)" }, model: { value: _vm.form.amenities, callback: function($$v) {
    _vm.$set(_vm.form, "amenities", $$v);
  }, expression: "form.amenities" } }, _vm._l(_vm.amenitySuggestions, function(a) {
    return _c("el-option", { key: a, attrs: { "label": a, "value": a } });
  }), 1)], 1), _c("div", { staticClass: "col-12 form-group" }, [_c("label", { staticClass: "control-label d-block" }, [_vm._v("Galería de imágenes")]), _c("div", { staticClass: "room-gallery" }, [_vm._l(_vm.form.images, function(img, idx) {
    return _c("div", { key: idx, staticClass: "room-gallery__item" }, [_c("img", { attrs: { "src": img.url, "alt": "imagen" } }), _c("button", { staticClass: "room-gallery__remove", attrs: { "type": "button", "title": "Quitar" }, on: { "click": function($event) {
      return _vm.removeImage(idx);
    } } }, [_vm._v("×")])]);
  }), _c("label", { staticClass: "room-gallery__add", class: { "is-loading": _vm.uploadingImage } }, [_c("i", { staticClass: "fa", class: _vm.uploadingImage ? "fa-spinner fa-spin" : "fa-plus" }), _c("span", [_vm._v(_vm._s(_vm.uploadingImage ? "Subiendo..." : "Agregar"))]), _c("input", { attrs: { "type": "file", "accept": "image/*", "multiple": "", "disabled": _vm.uploadingImage, "hidden": "" }, on: { "change": _vm.onPickImages } })])], 2), _c("small", { staticClass: "text-muted" }, [_vm._v("La primera imagen se usa como principal en las tarjetas de la web.")])]), _c("div", { staticClass: "col-4 form-group" }, [_c("label", { staticClass: "d-block" }, [_vm._v("Mostrar habitación")]), _c("el-switch", { model: { value: _vm.form.active, callback: function($$v) {
    _vm.$set(_vm.form, "active", $$v);
  }, expression: "form.active" } }), _c("small", { staticClass: "d-block text-muted" }, [_vm._v("Desactiva la habitación en todo el sistema.")])], 1), _c("div", { staticClass: "col-4 form-group" }, [_c("label", { staticClass: "d-block" }, [_vm._v("Visible en la web")]), _c("el-switch", { model: { value: _vm.form.web_visible, callback: function($$v) {
    _vm.$set(_vm.form, "web_visible", $$v);
  }, expression: "form.web_visible" } }), _c("small", { staticClass: "d-block text-muted" }, [_vm._v("Oculta la habitación solo en la web de reservas.")])], 1), _c("div", { staticClass: "col-4 form-group" }, [_c("label", { staticClass: "d-block" }, [_vm._v("Destacar en la web")]), _c("el-switch", { model: { value: _vm.form.featured, callback: function($$v) {
    _vm.$set(_vm.form, "featured", $$v);
  }, expression: "form.featured" } })], 1), _c("div", { staticClass: "col-12 row text-center" }, [_c("div", { staticClass: "col-6" }, [_c("el-button", { staticClass: "btn-block second-buton", on: { "click": _vm.onClose } }, [_vm._v("Cancelar")])], 1), _c("div", { staticClass: "col-6" }, [_c("el-button", { staticClass: "btn-block", attrs: { "native-type": "submit", "disabled": _vm.loading, "type": "primary", "loading": _vm.loading } }, [_vm._v("Guardar")])], 1)])])])]);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  "4ded2e2d",
  null,
  null
);
const ModalAddEdit = __component__$1.exports;
const List_vue_vue_type_style_index_0_scoped_a3dd9148_lang = "";
const _sfc_main = {
  props: {
    roomStatus: {
      type: Array,
      required: true
    },
    rooms: {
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
    ModalAddEdit,
    ModalRoomRates
  },
  data() {
    return {
      isVisible: false,
      items: [],
      categories: [],
      floors: [],
      room: null,
      establishmentIdSelected: null,
      openModalAddEdit: false,
      loading: false,
      openModalRoomRates: false,
      filter: {
        name: "",
        hotel_category_id: "",
        hotel_floor_id: "",
        establishment_id: "",
        status: "",
        page: 1
      },
      paginator: {
        size: 1,
        total: 1,
        per_page: 1
      },
      showLeftShadow: false,
      showRightShadow: false
    };
  },
  mounted() {
    this.items = this.rooms.data;
    this.paginator.size = this.rooms.last_page;
    this.paginator.total = this.rooms.total;
    this.paginator.per_page = this.rooms.per_page;
    this.filter.establishment_id = this.establishmentId;
    this.getTables();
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
    toggleInformation() {
      this.isVisible = !this.isVisible;
    },
    onFilter() {
      this.loading = true;
      const params = this.filter;
      this.$http.get("/hotels/rooms", { params }).then((response) => {
        this.items = response.data.rooms.data;
        this.paginator.size = response.data.rooms.last_page;
        this.paginator.total = response.data.rooms.total;
        this.paginator.per_page = response.data.rooms.per_page;
        this.getTables();
      }).finally(() => {
        this.loading = false;
      });
    },
    onChangeStatus(room, status) {
      this.loading = true;
      const payload = {
        status
      };
      this.$http.post(`/hotels/rooms/${room.id}/change-status`, payload).then((response) => {
        room.status = status;
        this.$message({
          message: response.data.message,
          type: "success"
        });
      }).finally(() => {
        this.loading = false;
      });
    },
    onShowMyRates(item) {
      if (!item.establishment) {
        this.$message({
          message: "Primero debe asignar habitación a un sucursal ",
          type: "warning"
        });
        return;
      }
      this.room = { ...item };
      this.openModalRoomRates = true;
    },
    onDelete(item) {
      this.$prompt(
        `Ingresa tu contraseña para eliminar la habitación "${item.name}".`,
        "Confirmar eliminación",
        {
          confirmButtonText: "Eliminar",
          cancelButtonText: "Cancelar",
          inputType: "password",
          inputPlaceholder: "Contraseña",
          type: "warning",
          inputValidator: (value) => value ? true : "Debes ingresar la contraseña"
        }
      ).then(({ value }) => {
        this.$http.delete(`/hotels/rooms/${item.id}/delete`, {
          data: { password: value }
        }).then((response) => {
          this.$message({
            type: "success",
            message: response.data.message
          });
          this.items = this.items.filter((i) => i.id !== item.id);
        }).catch((error) => {
          if (error.response && error.response.status === 422) {
            this.$message.error(
              error.response.data.message || "Contraseña incorrecta."
            );
          } else {
            this.axiosError(error);
          }
        });
      }).catch(() => {
      });
    },
    onEdit(item) {
      this.room = { ...item };
      this.openModalAddEdit = true;
    },
    onUpdateItem(data) {
      this.onFilter();
    },
    onAddItem(data) {
      this.onFilter();
    },
    onCreate() {
      this.room = null;
      this.openModalAddEdit = true;
    },
    getTables() {
      let establishment_id = this.filter.establishment_id ? this.filter.establishment_id : 0;
      this.$http.get(`/hotels/rooms/tables/${establishment_id}`).then((response) => {
        this.floors = response.data.floors;
        this.categories = response.data.categories;
      });
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/hotels/rooms" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-skyscraper", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21l18 0" } }), _c("path", { attrs: { "d": "M5 21v-14l8 -4v18" } }), _c("path", { attrs: { "d": "M19 21v-10l-6 -4" } }), _c("path", { attrs: { "d": "M9 9l0 .01" } }), _c("path", { attrs: { "d": "M9 12l0 .01" } }), _c("path", { attrs: { "d": "M9 15l0 .01" } }), _c("path", { attrs: { "d": "M9 18l0 .01" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("div", { staticClass: "btn-group flex-wrap" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": _vm.onCreate } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "btn-filter-content mb-3" }, [_c("el-button", { staticClass: "btn-show-filter", class: { shift: _vm.isVisible }, attrs: { "type": "secondary" }, on: { "click": _vm.toggleInformation } }, [_vm._v(" " + _vm._s(_vm.isVisible ? "Ocultar filtros" : "Mostrar filtros") + " ")])], 1), _vm.isVisible ? _c("div", { staticClass: "row" }, [_vm.userType === "admin" ? _c("div", { staticClass: "col-12 col-md-3 mb-3" }, [_c("div", { staticClass: "form-group" }, [_c("select", { directives: [{ name: "model", rawName: "v-model", value: _vm.filter.establishment_id, expression: "filter.establishment_id" }], staticClass: "form-control form-control-default", on: { "change": [function($event) {
    var $$selectedVal = Array.prototype.filter.call($event.target.options, function(o) {
      return o.selected;
    }).map(function(o) {
      var val = "_value" in o ? o._value : o.value;
      return val;
    });
    _vm.$set(_vm.filter, "establishment_id", $event.target.multiple ? $$selectedVal : $$selectedVal[0]);
  }, _vm.onFilter] } }, [_c("option", { attrs: { "value": "" } }, [_vm._v("Todos")]), _vm._l(_vm.establishments, function(item) {
    return _c("option", { key: item.id, domProps: { "value": item.id } }, [_vm._v(" " + _vm._s(item.description) + " ")]);
  })], 2)])]) : _vm._e(), _c("div", { staticClass: "col-12 col-md-3 mb-3" }, [_c("div", { staticClass: "form-group" }, [_c("select", { directives: [{ name: "model", rawName: "v-model", value: _vm.filter.status, expression: "filter.status" }], staticClass: "form-control form-control-default", on: { "change": [function($event) {
    var $$selectedVal = Array.prototype.filter.call($event.target.options, function(o) {
      return o.selected;
    }).map(function(o) {
      var val = "_value" in o ? o._value : o.value;
      return val;
    });
    _vm.$set(_vm.filter, "status", $event.target.multiple ? $$selectedVal : $$selectedVal[0]);
  }, _vm.onFilter] } }, [_c("option", { attrs: { "value": "" } }, [_vm._v("Filtrar por estado")]), _vm._l(_vm.roomStatus, function(st) {
    return _c("option", { key: st, domProps: { "value": st } }, [_vm._v(" " + _vm._s(st) + " ")]);
  })], 2)])]), _c("div", { staticClass: "col-12 col-md-3 mb-3" }, [_c("div", { staticClass: "form-group" }, [_c("select", { directives: [{ name: "model", rawName: "v-model", value: _vm.filter.hotel_floor_id, expression: "filter.hotel_floor_id" }], staticClass: "form-control form-control-default", on: { "change": [function($event) {
    var $$selectedVal = Array.prototype.filter.call($event.target.options, function(o) {
      return o.selected;
    }).map(function(o) {
      var val = "_value" in o ? o._value : o.value;
      return val;
    });
    _vm.$set(_vm.filter, "hotel_floor_id", $event.target.multiple ? $$selectedVal : $$selectedVal[0]);
  }, _vm.onFilter] } }, [_c("option", { attrs: { "value": "" } }, [_vm._v("Filtrar por ubicación")]), _vm._l(_vm.floors, function(fl) {
    return _c("option", { key: fl.id, domProps: { "value": fl.id } }, [_vm._v(" " + _vm._s(fl.description) + " ")]);
  })], 2)])]), _c("div", { staticClass: "col-12 col-md-3 mb-3" }, [_c("div", { staticClass: "form-group" }, [_c("select", { directives: [{ name: "model", rawName: "v-model", value: _vm.filter.hotel_category_id, expression: "filter.hotel_category_id" }], staticClass: "form-control form-control-default", on: { "change": [function($event) {
    var $$selectedVal = Array.prototype.filter.call($event.target.options, function(o) {
      return o.selected;
    }).map(function(o) {
      var val = "_value" in o ? o._value : o.value;
      return val;
    });
    _vm.$set(_vm.filter, "hotel_category_id", $event.target.multiple ? $$selectedVal : $$selectedVal[0]);
  }, _vm.onFilter] } }, [_c("option", { attrs: { "value": "" } }, [_vm._v("Filtrar por categoría")]), _vm._l(_vm.categories, function(ca) {
    return _c("option", { key: ca.id, domProps: { "value": ca.id } }, [_vm._v(" " + _vm._s(ca.description) + " ")]);
  })], 2)])]), _c("div", { staticClass: "col-12 col-md-3 mb-3" }, [_c("form", { staticClass: "form-group", on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.onFilter.apply(null, arguments);
  } } }, [_c("div", { staticClass: "input-group mb-3" }, [_c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.filter.name, expression: "filter.name" }], staticClass: "form-control form-control-default", attrs: { "type": "text", "placeholder": "Filtrar por nombre" }, domProps: { "value": _vm.filter.name }, on: { "input": function($event) {
    if ($event.target.composing)
      return;
    _vm.$set(_vm.filter, "name", $event.target.value);
  } } }), _vm._m(1)])])])]) : _vm._e(), _c("div", { staticClass: "col-md-12" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(2), _c("tbody", _vm._l(_vm.items, function(item) {
    return _c("tr", { key: item.id, class: { "table-info": !item.active } }, [_c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(item.id))]), _c("td", [_c("div", { staticClass: "d-flex align-items-center" }, [item.main_image_url ? _c("img", { staticStyle: { "width": "38px", "height": "38px", "object-fit": "cover", "border-radius": "5px", "margin-right": "8px" }, attrs: { "src": item.main_image_url, "alt": "" } }) : _vm._e(), _c("span", [_vm._v(_vm._s(item.name))]), item.featured ? _c("i", { staticClass: "fa fa-star text-warning ms-1", staticStyle: { "margin-left": "5px" }, attrs: { "title": "Destacada en la web" } }) : _vm._e()])]), _c("td", [_vm._v(_vm._s(item.category.description))]), _c("td", [_vm._v(_vm._s(item.floor.description))]), _c("td", [_vm._v(_vm._s(item.establishment ? item.establishment.description : ""))]), _c("td", [_c("el-button", { staticClass: "btn btn-sm btn-default", on: { "click": function($event) {
      return _vm.onShowMyRates(item);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-coins", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 14c0 1.657 2.686 3 6 3s6 -1.343 6 -3s-2.686 -3 -6 -3s-6 1.343 -6 3z" } }), _c("path", { attrs: { "d": "M9 14v4c0 1.656 2.686 3 6 3s6 -1.344 6 -3v-4" } }), _c("path", { attrs: { "d": "M3 6c0 1.072 1.144 2.062 3 2.598s4.144 .536 6 0c1.856 -.536 3 -1.526 3 -2.598c0 -1.072 -1.144 -2.062 -3 -2.598s-4.144 -.536 -6 0c-1.856 .536 -3 1.526 -3 2.598z" } }), _c("path", { attrs: { "d": "M3 6v10c0 .888 .772 1.45 2 2" } }), _c("path", { attrs: { "d": "M3 11c0 .888 .772 1.45 2 2" } })])])], 1), _c("td", [_vm._v(_vm._s(item.status))]), _c("td", { staticClass: "text-center" }, [item.status === "DISPONIBLE" ? _c("el-button", { staticClass: "btn btn-sm btn-warning", staticStyle: { "color": "#000 !important" }, attrs: { "disabled": _vm.loading }, on: { "click": function($event) {
      return _vm.onChangeStatus(item, "MANTENIMIENTO");
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-tool", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 10h3v-3l-3.5 -3.5a6 6 0 0 1 8 8l6 6a2 2 0 0 1 -3 3l-6 -6a6 6 0 0 1 -8 -8l3.5 3.5" } })]), _vm._v(" Mantenimiento ")]) : _vm._e(), item.status === "MANTENIMIENTO" ? _c("el-button", { staticClass: "btn btn-sm btn-info", attrs: { "disabled": _vm.loading }, on: { "click": function($event) {
      return _vm.onChangeStatus(item, "DISPONIBLE");
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-check", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l5 5l10 -10" } })]), _vm._v(" Habilitar ")]) : _vm._e()], 1), _c("td", { staticClass: "text-start" }, [item.active ? _c("span", [_vm._v("Si")]) : _c("span", [_vm._v("No")])]), _c("td", { staticClass: "text-end" }, [_c("el-button", { staticClass: "btn btn-sm btn-info me-1 btn-shad", attrs: { "disabled": _vm.loading }, on: { "click": function($event) {
      return _vm.onEdit(item);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _c("el-button", { staticClass: "btn btn-sm btn-danger btn-shad", attrs: { "disabled": _vm.loading }, on: { "click": function($event) {
      return _vm.onDelete(item);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])], 1)]);
  }), 0)])])]), _c("div", { staticClass: "text-center" }, [_c("el-pagination", { attrs: { "page-size": _vm.paginator.per_page, "page-count": _vm.paginator.size, "layout": "prev, pager, next", "total": _vm.paginator.total, "current-page": _vm.filter.page }, on: { "update:currentPage": function($event) {
    return _vm.$set(_vm.filter, "page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.filter, "page", $event);
  }, "current-change": _vm.onFilter } })], 1)])]), _c("ModalAddEdit", { attrs: { "visible": _vm.openModalAddEdit, "room": _vm.room, "establishments": _vm.establishments, "user-type": _vm.userType, "establishment-id": _vm.establishmentId }, on: { "update:visible": function($event) {
    _vm.openModalAddEdit = $event;
  }, "onAddItem": _vm.onAddItem, "onUpdateItem": _vm.onUpdateItem } }), _c("ModalRoomRates", { attrs: { "room": _vm.room, "visible": _vm.openModalRoomRates }, on: { "update:visible": function($event) {
    _vm.openModalRoomRates = $event;
  } } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Registro de habitaciones")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "input-group-append" }, [_c("button", { staticClass: "btn btn-outline-secondary btn-search-default", staticStyle: { "border-color": "#ced4da" }, attrs: { "type": "submit" } }, [_c("i", { staticClass: "fa fa-search" })])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", { staticClass: "text-end" }, [_vm._v("ID")]), _c("th", [_vm._v("Habitación")]), _c("th", [_vm._v("Categoría")]), _c("th", [_vm._v("Ubicación")]), _c("th", [_vm._v("Sucursal")]), _c("th", [_vm._v("Tarifas")]), _c("th", [_vm._v("Estado")]), _c("th"), _c("th", [_vm._v("Visible")]), _c("th")])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "a3dd9148",
  null,
  null
);
const List = __component__.exports;
export {
  List as default
};
