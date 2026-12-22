import PersonForm from "./form-c3726be5.js";
import Items from "./items-aca95e29.js";
import { D as DispatchOptions } from "./options-67cd7f1a.js";
import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { s as syncServerClock, a as setFreshDispatchDates, r as refreshStaleDispatchDates } from "./dispatch_dates-20d5f7fc.js";
import { k as setDefaultSeriesByMultipleDocumentTypes } from "./functions-36dc29db.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./vuex-5d38ee4a.js";
import "./index-2203e924.js";
import "./functions-fb58c2e1.js";
import "./form-defc7ac1.js";
import "./lots-ef65fa23.js";
import "./extra_info-c2326203.js";
import "./modal_item-12272887.js";
import "./lots_group-db589e36.js";
import "./dispatch-credential-alert-7f00ba76.js";
import "./vue.esm-79369350.js";
import "./index-9013fab9.js";
const _sfc_main = {
  props: [
    "document",
    "documentItems",
    "typeDocument",
    "dispatch",
    "configuration",
    "sale_note",
    "authUser"
  ],
  components: {
    PersonForm,
    Items,
    DispatchOptions
  },
  mixins: [setDefaultSeriesByMultipleDocumentTypes],
  data() {
    return {
      showDialogOptions: false,
      showDialogNewPerson: false,
      identityDocumentTypes: [],
      showDialogAddItems: false,
      transferReasonTypes: [],
      transportModeTypes: [],
      resource: "dispatches",
      establishment_id: null,
      loading_submit: false,
      related_document_types: [],
      establishments: [],
      drivers: [],
      driver: null,
      dispachers: [],
      dispacher: null,
      countries: [],
      unitTypes: [],
      customers: [],
      all_series: [],
      series: [],
      locations: [],
      errors: {
        errors: {}
      },
      recordId: null,
      form: {
        driver: {
          number: null,
          name: null,
          license: null,
          identity_document_type_id: null
        },
        dispatcher: {
          number: null,
          name: null,
          identity_document_type_id: "6"
        }
      },
      showEditQuantity: [],
      indexAffect: [],
      quantityNew: [],
      // Fecha de emisión puesta sola (no elegida por el usuario).
      autoIssueDate: null
    };
  },
  created() {
    this.loadConfiguration();
    this.$store.commit("setConfiguration", this.configuration);
    this.initForm();
  },
  mounted() {
    this.$http.post(`/${this.resource}/tables`).then((response) => {
      syncServerClock(response.data.server_clock);
      this.identityDocumentTypes = response.data.identityDocumentTypes;
      this.transferReasonTypes = response.data.transferReasonTypes;
      this.transportModeTypes = response.data.transportModeTypes;
      this.establishments = response.data.establishments;
      this.unitTypes = response.data.unitTypes;
      this.customers = response.data.customers;
      this.countries = response.data.countries;
      this.locations = response.data.locations;
      this.all_series = response.data.series;
      this.drivers = response.data.drivers;
      this.dispachers = response.data.dispachers;
      this.related_document_types = response.data.related_document_types;
    }).then(() => {
      this.form.establishment_id = this.document.establishment_id;
      this.form.date_of_shipping = null;
      this.autoIssueDate = setFreshDispatchDates(this.form);
      this.form.customer_id = this.document.customer_id;
      this.form.transfer_reason_type_id = "01";
      this.form.transport_mode_type_id = "02";
      this.form.items = this.document.items;
      if (this.documentItems !== void 0) {
        this.form.items = this.documentItems;
      }
      this.form.origin.country_id = this.document.establishment.country_id;
      if (this.configuration.set_address_by_establishment) {
        this.setOriginAddressByEstablishment();
      } else {
        this.form.origin.location_id = [
          this.document.establishment.department_id,
          this.document.establishment.province_id,
          this.document.establishment.district_id
        ];
        this.form.origin.address = this.document.establishment.address;
      }
      this.form.delivery.country_id = this.document.customer.country_id;
      this.form.delivery.location_id = [
        this.document.customer.department_id,
        this.document.customer.province_id,
        this.document.customer.district_id
      ];
      this.form.delivery.address = this.document.customer.address;
      this.form.packages_number = _.sumBy(this.document.items, (o) => {
        return parseFloat(o.quantity);
      });
      let total_weight = 0;
      this.form.items.forEach((element) => {
        if (element.attributes) {
          Object.values(element.attributes).forEach((attr) => {
            if (attr.attribute_type_id === "5032") {
              total_weight += parseFloat(attr.value) * parseFloat(element.quantity);
            }
          });
        }
      });
      this.form.total_weight = total_weight;
      if (this.dispatch) {
        this.form.transfer_reason_description = this.dispatch.transfer_reason_description;
        this.form.unit_type_id = this.dispatch.unit_type_id;
        this.form.total_weight = this.dispatch.total_weight;
        this.form.packages_number = this.dispatch.packages_number;
        this.form.observations = this.dispatch.observations;
        this.form.origin.address = !this.document.establishment.address || this.document.establishment.address === "-" ? this.dispatch.origin.address : this.document.establishment.address;
        this.form.delivery.address = !this.document.customer.address || this.document.customer.address === "-" ? this.dispatch.delivery.address : this.document.customer.address;
        this.form.dispatcher = this.dispatch.dispatcher;
        this.form.driver = this.dispatch.driver;
        this.form.license_plate = this.dispatch.license_plate;
        if (this.dispatch.secondary_license_plates) {
          this.form.secondary_license_plates = this.dispatch.secondary_license_plates;
        }
      }
    }).then(() => {
      this.changeEstablishment();
    });
  },
  computed: {
    ...mapState([
      "config"
    ]),
    showOrderFormExternal() {
      return ["i", "on"].includes(this.typeDocument);
    }
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        reference_document_id: this.typeDocument === "i" ? this.document.id : null,
        reference_quotation_id: this.typeDocument === "q" ? this.document.id : null,
        reference_order_note_id: this.typeDocument === "on" ? this.document.id : null,
        reference_sale_note_id: this.sale_note ? this.sale_note.id : null,
        establishment_id: null,
        document_type_id: "09",
        series_id: null,
        number: "#",
        date_of_issue: moment().format("YYYY-MM-DD"),
        time_of_issue: moment().format("HH:mm:ss"),
        date_of_shipping: moment().format("YYYY-MM-DD"),
        customer_id: null,
        observations: "",
        transport_mode_type_id: null,
        transfer_reason_type_id: null,
        transfer_reason_description: null,
        transshipment_indicator: false,
        port_code: null,
        unit_type_id: null,
        total_weight: 0,
        packages_number: null,
        container_number: null,
        license_plate: null,
        dispatcher: {
          identity_document_type_id: null
        },
        driver: {
          identity_document_type_id: null,
          license: null
        },
        delivery: {
          country_id: "PE",
          location_id: [],
          address: null
        },
        origin: {
          country_id: "PE",
          location_id: [],
          address: null
        },
        optional: {
          invoice_number: this.document.series + "-" + this.document.number
        },
        items: [],
        secondary_license_plates: {
          semitrailer: null
        },
        related: {},
        order_form_external: null,
        terms_condition: null
      };
    },
    setDescriptionOfItem(item) {
      if (item.name_product_pdf !== "" && !_.isNull(item.name_product_pdf)) {
        return item.name_product_pdf;
      }
      return item.description;
    },
    changeTransferReasonType() {
      if (this.form.transfer_reason_type_id === "09") {
        this.form.related = {
          number: null,
          document_type_id: "01"
        };
      } else {
        this.form.related = {};
      }
    },
    setOriginAddressByEstablishment() {
      if (this.configuration.set_address_by_establishment) {
        let establishment = _.find(this.establishments, { id: this.form.establishment_id });
        if (this.form.origin && establishment) {
          this.form.origin.address = establishment.address;
          this.form.origin.location_id = [
            establishment.department_id,
            establishment.province_id,
            establishment.district_id
          ];
        }
      }
    },
    ...mapActions([
      "loadConfiguration"
    ]),
    changeTransport() {
      let v = _.find(this.dispachers, { "id": this.dispacher });
      if (v !== void 0) {
        this.form.dispatcher.number = v.number;
        this.form.dispatcher.name = v.name;
        this.form.dispatcher.identity_document_type_id = v.identity_document_type_id;
      }
    },
    searchDispatcher(data) {
      this.form.dispatcher.name = this.form.dispatcher.identity_document_type_id === "1" ? data.nombre_completo : data.nombre_o_razon_social;
    },
    searchDriver(data) {
      this.form.driver.name = this.form.driver.identity_document_type_id === "1" ? data.nombre_completo : data.nombre_o_razon_social;
      if (data.license)
        this.form.driver.license = data.license;
      const license_data = data.license_data;
      if (license_data) {
        const detail = [license_data.category, license_data.state].filter((v) => v).join(" - ");
        if (detail)
          this.$message.success(`Licencia: ${detail}`);
      }
    },
    // Consulta MTC de la licencia del conductor. El nombre y el número solo
    // se completan si están vacíos, para no pisar lo consultado a RENIEC.
    searchDriverLicense(data) {
      if (!data)
        return;
      if (data.license)
        this.form.driver.license = data.license;
      if (data.name && !this.form.driver.name)
        this.form.driver.name = data.name;
      if (data.number && !this.form.driver.number)
        this.form.driver.number = data.number;
      const detail = [data.category, data.state].filter((v) => v).join(" - ");
      if (detail)
        this.$message.success(`Licencia: ${detail}`);
    },
    // Consulta de placa: normaliza el número y avisa marca/modelo hallados.
    searchLicensePlate(data) {
      if (!data)
        return;
      if (data.plate_number)
        this.form.license_plate = data.plate_number;
      const detail = [data.brand, data.model].filter((v) => v).join(" ");
      if (detail)
        this.$message.success(`Vehículo: ${detail}`);
    },
    // Consulta de placa del semirremolque.
    searchSemitrailerPlate(data) {
      if (!data)
        return;
      if (data.plate_number)
        this.form.secondary_license_plates.semitrailer = data.plate_number;
      const detail = [data.brand, data.model].filter((v) => v).join(" ");
      if (detail)
        this.$message.success(`Semirremolque: ${detail}`);
    },
    changeDriver() {
      let v = _.find(this.drivers, { "id": this.driver });
      if (v !== void 0) {
        this.form.driver.number = v.number;
        this.form.driver.license = v.license;
        this.form.driver.identity_document_type_id = v.identity_document_type_id;
      }
    },
    changeEstablishment() {
      this.form.establishment = _.find(this.establishments, { "id": this.form.establishment_id });
      this.filterSeries();
      this.setOriginAddressByEstablishment();
      this.generalSetDefaultSerieByDocumentType("09");
    },
    changeDateOfIssue() {
      this.form.date_of_shipping = this.form.date_of_issue;
    },
    filterSeries() {
      this.form.series_id = null;
      this.series = _.filter(this.all_series, {
        "establishment_id": this.form.establishment_id,
        "document_type_id": this.form.document_type_id
      });
      this.form.series_id = this.series.length > 0 ? this.series[0].id : null;
    },
    clickRemoveItem(index) {
      this.form.items.splice(index, 1);
    },
    submit() {
      if (this.config.affect_all_documents) {
        this.form.terms_condition = this.config.terms_condition_sale;
      }
      if (!this.form.delivery_address_id) {
        this.$alert("Debe seleccionar una dirección de entrega con UBIGEO", "Advertencia", {
          confirmButtonText: "OK",
          type: "warning"
        });
        return;
      }
      this.autoIssueDate = refreshStaleDispatchDates(this.form, this.autoIssueDate);
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.recordId = response.data.data.id;
          this.showDialogOptions = true;
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          this.$message.error(error.response.data.message);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    close() {
      location.href = "/dispatches";
    },
    async clickEditQuantity(id) {
      await this.quantityNew.push(this.form.items[id].quantity);
      await this.indexAffect.push(id);
    },
    clickDecrease(index) {
      this.form.items[index].quantity = parseInt(this.form.items[index].quantity - 1);
      if (this.form.items[index].quantity <= this.getMinQuantity()) {
        this.setMinQuantity(index);
        return;
      }
    },
    clickIncrease(index) {
      this.form.items[index].quantity = parseInt(this.form.items[index].quantity) + 1;
      if (this.form.items[index].quantity >= this.getMaxQuantity(index)) {
        this.setMaxQuantity(index);
        return;
      }
    },
    getMinQuantity() {
      return 0.01;
    },
    setMinQuantity(index) {
      this.form.items[index].quantity = this.getMinQuantity();
    },
    getMaxQuantity(index) {
      return parseInt(this.quantityNew[index]);
    },
    setMaxQuantity(index) {
      this.form.items[index].quantity = this.getMaxQuantity(index);
    },
    async validateQuantity(index) {
      if (!this.form.items[index].quantity) {
        await this.setMinQuantity(index);
      }
      if (isNaN(Number(this.form.items[index].quantity))) {
        await this.setMinQuantity(index);
      }
      if (typeof parseFloat(this.form.items[index].quantity) !== "number") {
        await this.setMinQuantity(index);
      }
      if (this.form.items[index].quantity <= this.getMinQuantity()) {
        await this.setMinQuantity(index);
      }
      if (this.form.items[index].quantity >= this.getMaxQuantity(index)) {
        await this.setMaxQuantity(index);
      }
    },
    async clickEditSuccess(index) {
      await this.indexAffect.splice(this.indexAffect.indexOf(index), 1);
    },
    filterIndex(index) {
      let value_index = this.indexAffect.some((i) => i == index);
      return value_index;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card mb-0 pt-2 pt-md-0" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.establishment } }, [_vm._m(1), _c("el-select", { on: { "change": _vm.changeEstablishment }, model: { value: _vm.form.establishment_id, callback: function($$v) {
    _vm.$set(_vm.form, "establishment_id", $$v);
  }, expression: "form.establishment_id" } }, _vm._l(_vm.establishments, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.establishment ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.establishment[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.series_id } }, [_vm._m(2), _c("el-select", { attrs: { "disabled": _vm.generalDisabledSeries() }, model: { value: _vm.form.series_id, callback: function($$v) {
    _vm.$set(_vm.form, "series_id", $$v);
  }, expression: "form.series_id" } }, _vm._l(_vm.series, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.number, "value": option.id } });
  }), 1), _vm.errors.series_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.series_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_issue } }, [_vm._m(3), _c("el-date-picker", { attrs: { "clearable": false, "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_of_issue, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_issue", $$v);
  }, expression: "form.date_of_issue" } }), _vm.errors.date_of_issue ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_issue[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_shipping } }, [_vm._m(4), _c("el-date-picker", { attrs: { "clearable": false, "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_of_shipping, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_shipping", $$v);
  }, expression: "form.date_of_shipping" } }), _vm.errors.date_of_shipping ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_shipping[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.customer } }, [_vm._m(5), _c("el-select", { model: { value: _vm.form.customer_id, callback: function($$v) {
    _vm.$set(_vm.form, "customer_id", $$v);
  }, expression: "form.customer_id" } }, _vm._l(_vm.customers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.customer ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.transport_mode_type_id } }, [_vm._m(6), _c("el-select", { model: { value: _vm.form.transport_mode_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "transport_mode_type_id", $$v);
  }, expression: "form.transport_mode_type_id" } }, _vm._l(_vm.transportModeTypes, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.transport_mode_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.transport_mode_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.transfer_reason_type_id } }, [_vm._m(7), _c("el-select", { on: { "change": _vm.changeTransferReasonType }, model: { value: _vm.form.transfer_reason_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "transfer_reason_type_id", $$v);
  }, expression: "form.transfer_reason_type_id" } }, _vm._l(_vm.transferReasonTypes, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.transfer_reason_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.transfer_reason_type_id[0]) } }) : _vm._e()], 1)]), _vm.form.transfer_reason_type_id === "09" ? [_c("div", { staticClass: "col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors["related.number"] } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número de documento (DAM) "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Formato del campo: XXXX-XX-XXX-XXXXXX, Ejemplo: 0001-01-002-001234", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })]), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])], 1), _c("el-input", { attrs: { "placeholder": "0001-01-002-001234" }, model: { value: _vm.form.related.number, callback: function($$v) {
    _vm.$set(_vm.form.related, "number", $$v);
  }, expression: "form.related.number" } }), _vm.errors["related.number"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["related.number"][0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors["related.document_type_id"] } }, [_vm._m(8), _c("el-select", { attrs: { "disabled": "" }, model: { value: _vm.form.related.document_type_id, callback: function($$v) {
    _vm.$set(_vm.form.related, "document_type_id", $$v);
  }, expression: "form.related.document_type_id" } }, _vm._l(_vm.related_document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors["related.document_type_id"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["related.document_type_id"][0]) } }) : _vm._e()], 1)])] : _vm._e(), _c("div", { class: _vm.form.transfer_reason_type_id === "09" ? "col-lg-12" : "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.transfer_reason_description } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripción de motivo de traslado")]), _c("el-input", { attrs: { "rows": 3, "type": "textarea" }, model: { value: _vm.form.transfer_reason_description, callback: function($$v) {
    _vm.$set(_vm.form, "transfer_reason_description", $$v);
  }, expression: "form.transfer_reason_description" } }), _vm.errors.transfer_reason_description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.transfer_reason_description[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.unit_type_id } }, [_vm._m(9), _c("el-select", { model: { value: _vm.form.unit_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "unit_type_id", $$v);
  }, expression: "form.unit_type_id" } }, _vm._l(_vm.unitTypes, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.unit_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.unit_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.total_weight } }, [_vm._m(10), _c("el-input-number", { attrs: { "max": 9999999999, "min": 0, "precision": 3, "step": 1 }, model: { value: _vm.form.total_weight, callback: function($$v) {
    _vm.$set(_vm.form, "total_weight", $$v);
  }, expression: "form.total_weight" } }), _vm.errors.total_weight ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.total_weight[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.packages_number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número de paquetes ")]), _c("el-input-number", { attrs: { "max": 9999999999, "min": 0, "precision": 0, "step": 1 }, model: { value: _vm.form.packages_number, callback: function($$v) {
    _vm.$set(_vm.form, "packages_number", $$v);
  }, expression: "form.packages_number" } }), _vm.errors.packages_number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.packages_number[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.observations } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Observaciones")]), _c("el-input", { attrs: { "rows": 3, "type": "textarea" }, model: { value: _vm.form.observations, callback: function($$v) {
    _vm.$set(_vm.form, "observations", $$v);
  }, expression: "form.observations" } }), _vm.errors.observations ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.observations[0]) } }) : _vm._e()], 1)]), _vm.showOrderFormExternal ? _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.order_form_external } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Orden de pedido "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Pedidos externos", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { model: { value: _vm.form.order_form_external, callback: function($$v) {
    _vm.$set(_vm.form, "order_form_external", $$v);
  }, expression: "form.order_form_external" } }), _vm.errors.order_form_external ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.order_form_external[0]) } }) : _vm._e()], 1)]) : _vm._e()], 2), _c("hr"), _c("h4", [_vm._v("Datos envío")]), _c("h6", [_vm._v("Dirección partida2")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.origin } }, [_vm._m(11), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.origin.country_id, callback: function($$v) {
    _vm.$set(_vm.form.origin, "country_id", $$v);
  }, expression: "form.origin.country_id" } }, _vm._l(_vm.countries, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.origin ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.origin.country_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.origin } }, [_vm._m(12), _c("el-cascader", { attrs: { "options": _vm.locations, "filterable": "" }, model: { value: _vm.form.origin.location_id, callback: function($$v) {
    _vm.$set(_vm.form.origin, "location_id", $$v);
  }, expression: "form.origin.location_id" } }), _vm.errors.origin ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.origin.location_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors["origin.address"] } }, [_vm._m(13), _c("el-input", { attrs: { "maxlength": 100, "placeholder": "Dirección..." }, model: { value: _vm.form.origin.address, callback: function($$v) {
    _vm.$set(_vm.form.origin, "address", $$v);
  }, expression: "form.origin.address" } }), _vm.errors["origin.address"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["origin.address"][0]) } }) : _vm._e()], 1)])]), _c("h6", [_vm._v("Dirección llegada")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.delivery } }, [_vm._m(14), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.delivery.country_id, callback: function($$v) {
    _vm.$set(_vm.form.delivery, "country_id", $$v);
  }, expression: "form.delivery.country_id" } }, _vm._l(_vm.countries, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.delivery ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.delivery.country_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.delivery } }, [_vm._m(15), _c("el-cascader", { attrs: { "options": _vm.locations, "filterable": "" }, model: { value: _vm.form.delivery.location_id, callback: function($$v) {
    _vm.$set(_vm.form.delivery, "location_id", $$v);
  }, expression: "form.delivery.location_id" } }), _vm.errors.delivery ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.delivery.location_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors["delivery.address"] } }, [_vm._m(16), _c("el-input", { attrs: { "maxlength": 100, "placeholder": "Dirección..." }, model: { value: _vm.form.delivery.address, callback: function($$v) {
    _vm.$set(_vm.form.delivery, "address", $$v);
  }, expression: "form.delivery.address" } }), _vm.errors["delivery.address"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["delivery.address"][0]) } }) : _vm._e()], 1)])]), _c("hr"), _c("h4", [_vm._v("Datos transportista")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.dispacher } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Selección rápida de transportista")]), _c("el-select", { attrs: { "clearable": "" }, on: { "change": _vm.changeTransport }, model: { value: _vm.dispacher, callback: function($$v) {
    _vm.dispacher = $$v;
  }, expression: "dispacher" } }, _vm._l(_vm.dispachers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.number + " - " + option.name, "value": option.id } });
  }), 1), _vm.errors.dispacher ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.dispacher[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_vm._v(" ")]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors["dispatcher.identity_document_type_id"] } }, [_vm._m(17), _c("el-select", { attrs: { "filterable": "", "disabled": "" }, model: { value: _vm.form.dispatcher.identity_document_type_id, callback: function($$v) {
    _vm.$set(_vm.form.dispatcher, "identity_document_type_id", $$v);
  }, expression: "form.dispatcher.identity_document_type_id" } }, _vm._l(_vm.identityDocumentTypes.filter((o) => o.id === "6"), function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors["dispatcher.identity_document_type_id"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["dispatcher.identity_document_type_id"][0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors["dispatcher.number"] } }, [_vm._m(18), _c("x-input-service", { attrs: { "identity_document_type_id": _vm.form.dispatcher.identity_document_type_id }, on: { "search": _vm.searchDispatcher }, model: { value: _vm.form.dispatcher.number, callback: function($$v) {
    _vm.$set(_vm.form.dispatcher, "number", $$v);
  }, expression: "form.dispatcher.number" } }), _vm.errors["dispatcher.number"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["dispatcher.number"][0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors["dispatcher.name"] } }, [_vm._m(19), _c("el-input", { attrs: { "maxlength": 100, "placeholder": "Nombre y/o razón social..." }, model: { value: _vm.form.dispatcher.name, callback: function($$v) {
    _vm.$set(_vm.form.dispatcher, "name", $$v);
  }, expression: "form.dispatcher.name" } }), _vm.errors["dispatcher.name"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["dispatcher.name"][0]) } }) : _vm._e()], 1)])]), _c("h4", [_vm._v("Datos conductor")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.driver } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Selección rápida de conductor")]), _c("el-select", { attrs: { "clearable": "" }, on: { "change": _vm.changeDriver }, model: { value: _vm.driver, callback: function($$v) {
    _vm.driver = $$v;
  }, expression: "driver" } }, _vm._l(_vm.drivers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.number + " - " + option.name, "value": option.id } });
  }), 1), _vm.errors.dispacher ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.dispacher[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_vm._v(" ")]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors["driver.identity_document_type_id"] } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo Doc. Identidad ")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.driver.identity_document_type_id, callback: function($$v) {
    _vm.$set(_vm.form.driver, "identity_document_type_id", $$v);
  }, expression: "form.driver.identity_document_type_id" } }, _vm._l(_vm.identityDocumentTypes, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors["driver.identity_document_type_id"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["driver.identity_document_type_id"][0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors["driver.number"] } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número")]), _c("x-input-service", { attrs: { "identity_document_type_id": _vm.form.driver.identity_document_type_id, "search_license": true }, on: { "search": _vm.searchDriver }, model: { value: _vm.form.driver.number, callback: function($$v) {
    _vm.$set(_vm.form.driver, "number", $$v);
  }, expression: "form.driver.number" } }), _vm.errors["driver.number"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["driver.number"][0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.license_plate } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número de placa del vehiculo ")]), _c("x-input-service", { attrs: { "service_type": "placa" }, on: { "search": _vm.searchLicensePlate }, model: { value: _vm.form.license_plate, callback: function($$v) {
    _vm.$set(_vm.form, "license_plate", $$v);
  }, expression: "form.license_plate" } }), _vm.errors.license_plate ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.license_plate[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Licencia del conductor")]), _c("x-input-service", { attrs: { "service_type": "licencia" }, on: { "search": _vm.searchDriverLicense }, model: { value: _vm.form.driver.license, callback: function($$v) {
    _vm.$set(_vm.form.driver, "license", $$v);
  }, expression: "form.driver.license" } })], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("N° placa semirremolque")]), _c("x-input-service", { attrs: { "service_type": "placa" }, on: { "search": _vm.searchSemitrailerPlate }, model: { value: _vm.form.secondary_license_plates.semitrailer, callback: function($$v) {
    _vm.$set(_vm.form.secondary_license_plates, "semitrailer", $$v);
  }, expression: "form.secondary_license_plates.semitrailer" } })], 1)])])]), _c("hr"), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v("Descripción")]), _c("th", { staticClass: "text-right font-weight-bold" }, [_vm._v("Cantidad")]), _vm.document ? [_c("th")] : _vm._e(), _c("th")], 2)]), _c("tbody", _vm._l(_vm.form.items, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(_vm.setDescriptionOfItem(row)))]), !_vm.filterIndex(index) ? [_c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(row.quantity))])] : _vm._e(), _vm.filterIndex(index) ? [_c("el-input", { ref: "inputQuantity", refInFor: true, attrs: { "tabindex": "2" }, on: { "blur": function($event) {
      return _vm.validateQuantity(index);
    } }, model: { value: row.quantity, callback: function($$v) {
      _vm.$set(row, "quantity", $$v);
    }, expression: "row.quantity" } }, [_c("el-button", { staticStyle: { "padding-right": "5px", "padding-left": "12px" }, attrs: { "slot": "prepend", "disabled": row.quantity < 0.01, "icon": "el-icon-minus" }, on: { "click": function($event) {
      return _vm.clickDecrease(index);
    } }, slot: "prepend" }), _c("el-button", { staticStyle: { "padding-right": "5px", "padding-left": "12px" }, attrs: { "slot": "append", "icon": "el-icon-plus" }, on: { "click": function($event) {
      return _vm.clickIncrease(index);
    } }, slot: "append" })], 1), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-success btn-shad btn-shad-text", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickEditSuccess(index);
    } } }, [_vm._v("Modificar ")])])] : _vm._e(), _vm.document && !_vm.filterIndex(index) ? [_c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickEditQuantity(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])])])] : _vm._e(), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(row.quantity))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveItem(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])], 2);
  }), 0)])])]), _c("div", { staticClass: "form-actions text-end mt-4" }, [_c("el-button", { staticClass: "second-buton me-2", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _vm.form.items.length > 0 ? _c("el-button", { attrs: { "loading": _vm.loading_submit, "native-type": "submit", "type": "primary" } }, [_vm._v("Generar ")]) : _vm._e()], 1)])]), _c("dispatch-options", { attrs: { "isUpdate": true, "recordId": _vm.recordId, "showClose": false, "showDialog": _vm.showDialogOptions }, on: { "update:showDialog": function($event) {
    _vm.showDialogOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOptions = $event;
  } } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Nueva Guía de Remisión 1")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Sucursal"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Serie"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Fecha de emisión"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Fecha de traslado"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v(" Cliente "), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Modo de traslado"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Motivo de traslado"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Tipo documento relacionado"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Unidad de medida"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Peso total"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("País"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Ubigeo"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Dirección"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("País"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Ubigeo"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Dirección"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Tipo Doc. Identidad"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Número"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Nombre y/o razón social"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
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
const form = __component__.exports;
export {
  form as default
};
