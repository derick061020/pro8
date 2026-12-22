import { I as ItemsForm } from "./form-defc7ac1.js";
import { W as WarehousesDetail } from "./select_warehouses-5522afb0.js";
import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { I as ItemSlotTooltip, a as ItemOptionDescription } from "./modal_item-12272887.js";
import { i as itemVariations } from "./item-variations-4a4d39d0.js";
import { V as VariationChips } from "./variation_chips-24466956.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { P as PurchaseQuotationOptions } from "./options-b2ec9a16.js";
import Logo from "./logo-d44c22e2.js";
import PersonForm from "./form-c3726be5.js";
import "./lots-ef65fa23.js";
import "./extra_info-c2326203.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
import "./functions-36dc29db.js";
import "./functions-fb58c2e1.js";
const item_vue_vue_type_style_index_0_lang = "";
const _sfc_main$1 = {
  mixins: [itemVariations],
  props: [
    "recordItem",
    "showDialog"
  ],
  components: {
    itemForm: ItemsForm,
    WarehousesDetail,
    VariationChips
  },
  data() {
    return {
      can_add_new_product: true,
      loading_search: false,
      titleDialog: "Agregar Producto o Servicio",
      resource: "purchase-quotations",
      showDialogNewItem: false,
      errors: {},
      form: {},
      all_items: [],
      items: [],
      last_search_input: null,
      aux_items: [],
      showWarehousesDetail: false,
      warehousesDetail: [],
      itemSearchTerm: ""
    };
  },
  watch: {
    showDialog(newVal) {
      if (newVal) {
        this.itemSearchTerm = "";
      }
    }
  },
  async created() {
    this.loadConfiguration();
    this.debouncedSearchItems = _.debounce(this.searchItems, 300);
    await this.initForm();
    await this.getItems();
    this.$eventHub.$on("reloadDataItems", this.onReloadDataItems);
  },
  beforeDestroy() {
    this.debouncedSearchItems.cancel();
    this.$eventHub.$off("reloadDataItems", this.onReloadDataItems);
  },
  computed: {
    ...mapState([
      "config"
    ])
  },
  methods: {
    ...mapActions([
      "loadConfiguration"
    ]),
    clickWarehouseDetail() {
      if (!this.form.item_id) {
        return this.$message.error("Seleccione un item");
      }
      let item = _.find(this.items, { "id": this.form.item_id });
      this.warehousesDetail = item.warehouses;
      this.showWarehousesDetail = true;
    },
    searchRemoteItems(input) {
      this.itemSearchTerm = input;
      this.last_search_input = input;
      if (input.length > 2) {
        this.loading_search = true;
        this.debouncedSearchItems(input);
      } else {
        this.debouncedSearchItems.cancel();
        this.loading_search = false;
        this.filterItems();
      }
    },
    async searchItems(input) {
      const params = {
        "input": input,
        "search_by_barcode": this.search_item_by_barcode ? 1 : 0
      };
      await this.$http.get(`/${this.resource}/search-items/`, { params }).then((response) => {
        if (input !== this.last_search_input)
          return;
        this.items = response.data.items;
        this.enabledSearchItemsBarcode();
        this.enabledSearchItemBySeries();
        if (this.items.length == 0) {
          this.filterItems();
        }
      }).finally(() => {
        if (input === this.last_search_input) {
          this.loading_search = false;
        }
      });
    },
    filterItems() {
      this.items = this.mergeSelectedItem(this.all_items);
    },
    mergeSelectedItem(items) {
      const selected = this.form.item_id ? this.form.item : null;
      if (selected && selected.id && !_.find(items, { "id": selected.id })) {
        return [selected, ...items];
      }
      return items;
    },
    enabledSearchItemsBarcode() {
      if (this.search_item_by_barcode) {
        this.$refs.selectBarcode.$data.selectedLabel = "";
        if (this.items.length == 1) {
          this.form.item_id = this.items[0].id;
          this.$refs.selectBarcode.blur();
          this.changeItem();
        }
      }
    },
    async enabledSearchItemBySeries() {
      if (this.config.search_item_by_series && this.items.length == 1) {
        this.$notify({ title: "Serie ubicada", message: "Producto añadido!", type: "success", duration: 1200 });
        this.form.item_id = this.items[0].id;
        this.$refs.selectSearchNormal.$data.selectedLabel = "";
        await this.changeItem();
        if (!this.form.item_id) {
          return;
        }
        this.lots = await this.form.item.lots.map((lot) => {
          lot.has_sale = true;
        });
        await this.clickAddItem();
        this.$refs.selectSearchNormal.$data.selectedLabel = "";
      }
      if (this.config.search_item_by_series && this.items.length == 0) {
        this.$notify({ title: "Serie no ubicada", message: "", type: "warning", duration: 1200 });
      }
    },
    initForm() {
      this.errors = {};
      this.form = {
        item_id: null,
        item: {},
        quantity: 1,
        unit_type_id: null,
        is_set: false
      };
    },
    ItemSlotTooltipView(item) {
      return ItemSlotTooltip(item);
    },
    ItemOptionDescriptionView(item) {
      return ItemOptionDescription(item);
    },
    ItemOptionTitleView(item) {
      return ItemSlotTooltip(item).replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]*>/g, "").trim();
    },
    create() {
    },
    close() {
      this.initForm();
      this.$emit("update:showDialog", false);
    },
    changeItem() {
      if (this.expandParentItem(_.find(this.items, { "id": this.form.item_id }))) {
        return;
      }
      this.form.item = _.find(this.items, { "id": this.form.item_id }) || {};
      this.form.quantity = 1;
    },
    clickAddItem() {
      this.$emit("add", this.form);
      this.initForm();
      this.setFocusSelectItem();
    },
    setFocusSelectItem() {
      this.$refs.selectSearchNormal.$el.getElementsByTagName("input")[0].focus();
    },
    getItems() {
      return this.$http.get(`/${this.resource}/item/tables`).then((response) => {
        this.all_items = response.data.items;
        this.filterItems();
      });
    },
    onReloadDataItems(item_id) {
      this.reloadDataItems(item_id);
      this.itemSearchTerm = "";
    },
    reloadDataItems(item_id) {
      this.$http.get(`/${this.resource}/search/item/${item_id}`).then((response) => {
        this.items = response.data.items;
        this.form.item_id = item_id;
        this.changeItem();
      });
    },
    focusSelectItem() {
      this.$refs.selectSearchNormal.$el.getElementsByTagName("input")[0].focus();
    },
    openNewItemDialog() {
      this.showDialogNewItem = true;
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "close-on-click-modal": false, "title": _vm.titleDialog, "visible": _vm.showDialog, "top": "7vh" }, on: { "close": _vm.close, "closed": function($event) {
    return _vm.$emit("closed");
  }, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.clickAddItem.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-sm-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_id }, attrs: { "id": "custom-select" } }, [_c("label", { staticClass: "control-label d-flex align-items-center" }, [_vm._v(" Producto/Servicio "), _vm.can_add_new_product ? _c("span", { staticClass: "btn-add-new-product", on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogNewItem = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 5l0 14" } }), _c("path", { attrs: { "d": "M5 12l14 0" } })])]) : _vm._e()]), [_c("el-input", { staticClass: "input-search-product", attrs: { "id": "custom-input" } }, [_c("el-select", { ref: "selectSearchNormal", attrs: { "slot": "prepend", "id": "select-width", "disabled": _vm.recordItem != null, "loading": _vm.loading_search, "remote-method": _vm.searchRemoteItems, "filterable": "", "placeholder": "Buscar", "popper-class": "el-select-items", "remote": "" }, on: { "change": _vm.changeItem, "focus": _vm.focusSelectItem }, slot: "prepend", model: { value: _vm.form.item_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_id", $$v);
  }, expression: "form.item_id" } }, [_vm._l(_vm.items, function(option) {
    return [_c("el-option", { key: option.id, attrs: { "label": _vm.ItemOptionDescriptionView(option), "title": option.variations_count > 0 ? null : _vm.ItemOptionTitleView(option), "value": option.id } }, [option.variations_count > 0 ? _c("div", { staticClass: "d-flex align-items-center justify-content-between", on: { "click": function($event) {
      $event.stopPropagation();
      return _vm.toggleExpandVariations(option);
    } } }, [_c("span", [_vm._v(" " + _vm._s(_vm.ItemOptionDescriptionView(option)) + " "), _c("el-tag", { attrs: { "type": "info" } }, [_vm._v(_vm._s(option.variations_count) + " variaciones")])], 1), _c("span", { staticClass: "d-flex align-items-center" }, [_c("small", { staticClass: "me-2" }, [_vm._v("Stock en variaciones: " + _vm._s(_vm.formatVariationStock(_vm.variationsTotalStock(option))))]), _c("i", { class: _vm.expanded_parent_ids.includes(option.id) ? "el-icon-arrow-up" : "el-icon-arrow-down" })])]) : _vm._e()]), option.variations_count > 0 && _vm.expanded_parent_ids.includes(option.id) ? [_vm._l(_vm.variationGroups(option), function(group) {
      return [group.name ? _c("div", { key: "variation-group-" + option.id + "-" + group.key, staticClass: "variation-group-header" }, [group.color ? _c("span", { staticClass: "variation-group-header__dot", style: { background: group.color } }) : _vm._e(), _c("span", { staticClass: "variation-group-header__name" }, [_vm._v(_vm._s(group.name))]), _c("small", [_vm._v(_vm._s(_vm.formatVariationStock(group.stock)) + " en stock")])]) : _vm._e(), _vm._l(group.variations, function(variation) {
        return _c("el-option", { key: "variation-" + variation.id, staticClass: "variation-child-option", attrs: { "label": variation.description, "value": variation.id } }, [_c("div", { staticClass: "d-flex align-items-center justify-content-between", on: { "click": function($event) {
          $event.stopPropagation();
          return _vm.selectVariation(variation);
        } } }, [_c("span", { staticClass: "d-flex align-items-center" }, [variation.rest_attributes.length ? _c("variation-chips", { attrs: { "attributes": variation.rest_attributes } }) : [_vm._v(_vm._s(variation.variation_label || variation.description))], _c("small", { staticClass: "text-soft ms-2" }, [_vm._v(_vm._s(variation.internal_id)), variation.barcode ? [_vm._v(" · " + _vm._s(variation.barcode))] : _vm._e()], 2)], 2), _c("small", [_vm._v("Stock: " + _vm._s(_vm.formatVariationStock(variation.stock)))])])]);
      })];
    })] : _vm._e()];
  }), _c("template", { slot: "empty" }, [_vm.loading_search ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" Cargando... ")]) : _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No se encontraron resultados ")]), !_vm.loading_search ? _c("div", { staticClass: "el-select-dropdown__item new-option", on: { "click": function($event) {
    $event.stopPropagation();
    return _vm.openNewItemDialog.apply(null, arguments);
  } } }, [_c("span", [_vm._v(_vm._s(_vm.itemSearchTerm ? `Crear producto "${_vm.itemSearchTerm}"` : "Crear producto"))])]) : _vm._e()])], 2)], 1)], _vm.errors.item_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_id[0]) } }) : _vm._e()], 2)]), _c("div", { staticClass: "col-sm-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.quantity } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad")]), _c("el-input-number", { attrs: { "disabled": _vm.form.item.calculate_quantity, "min": 0.01 }, model: { value: _vm.form.quantity, callback: function($$v) {
    _vm.$set(_vm.form, "quantity", $$v);
  }, expression: "form.quantity" } }), _vm.errors.quantity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity[0]) } }) : _vm._e()], 1)])])])]), _c("item-form", { attrs: { "external": true, "showDialog": _vm.showDialogNewItem, "input_item": _vm.itemSearchTerm }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewItem = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewItem = $event;
  } } }), _c("warehouses-detail", { attrs: { "showDialog": _vm.showWarehousesDetail, "warehouses": _vm.warehousesDetail }, on: { "update:showDialog": function($event) {
    _vm.showWarehousesDetail = $event;
  }, "update:show-dialog": function($event) {
    _vm.showWarehousesDetail = $event;
  } } }), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")]), _vm.form.item_id ? _c("el-button", { staticClass: "add", attrs: { "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v("Agregar ")]) : _vm._e()], 1)], 1);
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
const QuotationFormItem = __component__$1.exports;
const _sfc_main = {
  props: ["id"],
  components: { QuotationFormItem, PersonForm, PurchaseQuotationOptions, Logo },
  computed: {
    getCurrentLogo() {
      const isDarkMode = document.documentElement.classList.contains("dark");
      if (isDarkMode && this.company.logo_dark) {
        return `/storage/uploads/logos/${this.company.logo_dark}`;
      }
      if (this.company.logo) {
        return `/storage/uploads/logos/${this.company.logo}`;
      }
      return "";
    },
    personFormInput() {
      const term = (this.supplierSearchTerm || "").trim();
      if (!term)
        return "";
      if (/^\d+$/.test(term)) {
        let identity_document_type_id = null;
        if (term.length === 8)
          identity_document_type_id = "1";
        if (term.length === 11)
          identity_document_type_id = "6";
        return {
          number: term,
          ...identity_document_type_id ? { identity_document_type_id } : {}
        };
      }
      return term;
    }
  },
  data() {
    return {
      resource: "purchase-quotations",
      showDialogAddItem: false,
      renderDialogAddItem: false,
      showDialogNewPerson: false,
      personRecordId: null,
      showDialogOptions: false,
      loading_submit: false,
      loading_form: false,
      errors: {},
      form: {},
      suppliers: [],
      company: null,
      establishments: [],
      establishment: null,
      currency_type: {},
      purchaseQuotationNewId: null,
      activePanel: 0,
      loading_search: false,
      propIsUpdate: false,
      button_text: "Generar",
      supplierSearchTerm: ""
    };
  },
  watch: {
    showDialogAddItem(newVal) {
      if (newVal) {
        this.renderDialogAddItem = true;
      }
    },
    showDialogNewPerson(newVal) {
      if (!newVal) {
        this.supplierSearchTerm = "";
      }
    }
  },
  async created() {
    await this.initForm();
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.establishments = response.data.establishments;
      this.suppliers = response.data.suppliers;
      this.company = response.data.company;
      this.form.establishment_id = this.establishments.length > 0 ? this.establishments[0].id : null;
      this.changeEstablishment();
      this.changeDateOfIssue();
      this.allCustomers();
    });
    this.loading_form = true;
    this.$eventHub.$on("reloadDataPersons", () => {
      this.reloadDataSuppliers();
      this.supplierSearchTerm = "";
    });
    await this.isUpdate();
  },
  methods: {
    async isUpdate() {
      if (this.id) {
        await this.$http.get(`/${this.resource}/record/${this.id}`).then((response) => {
          this.form = response.data.data.purchase_quotation;
          this.form.suppliers = Object.values(response.data.data.purchase_quotation.suppliers);
        });
        this.button_text = "Actualizar";
        this.propIsUpdate = true;
      }
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        user_id: null,
        prefix: "COTC",
        establishment_id: null,
        date_of_issue: moment().format("YYYY-MM-DD"),
        time_of_issue: moment().format("HH:mm:ss"),
        suppliers: [],
        items: [],
        actions: {
          format_pdf: "a4"
        }
      };
      this.clickAddSupplier();
    },
    searchRemoteSuppliers(input) {
      this.supplierSearchTerm = input;
      if (input.length > 1) {
        this.loading_search = true;
        let parameters = `input=${input}`;
        this.$http.get(`/reports/data-table/persons/suppliers?${parameters}`).then((response) => {
          this.suppliers = response.data.persons;
          this.loading_search = false;
        });
      } else {
        this.filterSuppliers();
      }
    },
    async changeSupplier(index) {
      let supplier = await _.find(this.suppliers, { "id": this.form.suppliers[index].supplier_id });
      this.form.suppliers[index].email = supplier.email;
      this.form.suppliers[index].name = supplier.name;
      this.form.suppliers[index].number = supplier.number;
    },
    clickAddSupplier() {
      this.form.suppliers.push({
        supplier_id: null,
        email: null
      });
    },
    clickCancel(index) {
      this.form.suppliers.splice(index, 1);
    },
    resetForm() {
      this.initForm();
      this.form.establishment_id = this.establishments.length > 0 ? this.establishments[0].id : null;
      this.changeEstablishment();
      this.changeDateOfIssue();
      this.allCustomers();
    },
    changeEstablishment() {
      this.establishment = _.find(this.establishments, { "id": this.form.establishment_id });
    },
    cleanCustomer() {
      this.form.customer_id = null;
    },
    changeDateOfIssue() {
    },
    allCustomers() {
    },
    addRow(row) {
      this.form.items.push(JSON.parse(JSON.stringify(row)));
    },
    clickRemoveItem(index) {
      this.form.items.splice(index, 1);
    },
    /*async validateSuppliers(){
    
                    let cont = 0
                    await this.form.suppliers.forEach(element => {
                        if(!element.email){
                            cont++
                        }
                    });
    
                    if(cont > 0)
                        return {success:false, message:'El campo correo electrónico es requerido'}
    
                    return {success:true}
                },*/
    async submit() {
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.resetForm();
          this.purchaseQuotationNewId = response.data.data.id;
          this.showDialogOptions = true;
          this.isUpdate();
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
      location.href = "/purchase-quotations";
    },
    reloadDataSuppliers() {
      this.$http.get(`/${this.resource}/table/suppliers`).then((response) => {
        this.suppliers = response.data;
      });
    },
    openNewPersonDialog() {
      this.personRecordId = null;
      this.showDialogNewPerson = true;
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card mb-0 pt-2 pt-md-0" }, [_c("span", { staticClass: "module-title-marker", attrs: { "data-page-title": "Nueva Cotización" } }), _vm.loading_form ? _c("div", { staticClass: "tab-content tab-content-default row-new" }, [_c("div", { staticClass: "invoice p-0" }, [_c("header", { staticClass: "clearfix clearfix-default py-2 px-0 px-md-2" }, [_c("div", { staticClass: "row mx-1 my-1 mx-md-1 my-md-0" }, [_c("div", { staticClass: "col-sm-2 text-center mt-3 mb-0 d-none d-md-block" }, [_c("logo", { attrs: { "url": "/", "path_logo": _vm.getCurrentLogo } })], 1), _c("div", { staticClass: "col-sm-5 text-start mt-3 mb-0 d-none d-md-block" }, [_c("address", { staticClass: "ib me-2" }, [_c("span", { staticClass: "font-weight-bold d-block" }, [_vm._v("COTIZACIÓN")]), _c("span", { staticClass: "font-weight-bold" }, [_vm._v(_vm._s(_vm.company.name))]), _c("br"), _vm.establishment.address != "-" ? _c("div", [_vm._v(_vm._s(_vm.establishment.address) + ", ")]) : _vm._e(), _vm._v(" " + _vm._s(_vm.establishment.district.description) + ", " + _vm._s(_vm.establishment.province.description) + ", " + _vm._s(_vm.establishment.department.description) + " - " + _vm._s(_vm.establishment.country.description) + " "), _c("br"), _vm._v(" " + _vm._s(_vm.establishment.email) + " - "), _vm.establishment.telephone != "-" ? _c("span", [_vm._v(_vm._s(_vm.establishment.telephone))]) : _vm._e()])]), _c("div", { staticClass: "row p-0 m-0 col-md-5" }, [_c("div", { staticClass: "col-md-6 col-12 ms-auto" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_issue } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fec. Emisión")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, on: { "change": _vm.changeDateOfIssue }, model: { value: _vm.form.date_of_issue, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_issue", $$v);
  }, expression: "form.date_of_issue" } }), _vm.errors.date_of_issue ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_issue[0]) } }) : _vm._e()], 1)])])])]), _c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body m-3 m-md-4" }, [_c("div", { staticClass: "row mt-1" }, [_c("div", { staticClass: "col-12" }, [_c("table", { attrs: { "width": "100%" } }, [_c("thead", [_c("tr", { attrs: { "width": "100%" } }, [_vm.form.suppliers.length > 0 ? _c("th", { staticClass: "pb-2", attrs: { "width": "55%" } }, [_vm._v("Proveedor ")]) : _vm._e(), _vm.form.suppliers.length > 0 ? _c("th", { staticClass: "pb-2", attrs: { "width": "30%" } }, [_vm._v("Correo electrónico")]) : _vm._e(), _c("th", { attrs: { "width": "15%" } })])]), _c("tbody", [_vm._l(_vm.form.suppliers, function(row, index) {
    return _c("tr", { key: index, attrs: { "width": "100%" } }, [_c("td", { attrs: { "width": "55%" } }, [_c("div", { staticClass: "form-group mb-1 me-2 position-relative" }, [_c("el-select", { attrs: { "filterable": "", "remote": "", "remote-method": _vm.searchRemoteSuppliers, "loading": _vm.loading_search }, on: { "change": function($event) {
      return _vm.changeSupplier(index);
    } }, model: { value: row.supplier_id, callback: function($$v) {
      _vm.$set(row, "supplier_id", $$v);
    }, expression: "row.supplier_id" } }, [_vm._l(_vm.suppliers, function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
    }), _c("template", { slot: "empty" }, [_vm.loading_search ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" Cargando... ")]) : _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No se encontraron resultados ")]), !_vm.loading_search ? _c("div", { staticClass: "el-select-dropdown__item new-option", on: { "click": function($event) {
      $event.stopPropagation();
      return _vm.openNewPersonDialog.apply(null, arguments);
    } } }, [_c("span", [_vm._v(_vm._s(_vm.supplierSearchTerm ? `Crear proveedor "${_vm.supplierSearchTerm}"` : "Crear proveedor"))])]) : _vm._e()])], 2), row.supplier_id ? [_c("span", { staticClass: "btn-add-new btn-add-new-p-quotation btn-edit-person", attrs: { "title": "Editar proveedor" }, on: { "click": function($event) {
      $event.preventDefault();
      _vm.personRecordId = row.supplier_id;
      _vm.showDialogNewPerson = true;
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-user-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h3.5" } }), _c("path", { attrs: { "d": "M18.42 15.61a2.1 2.1 0 0 1 2.97 2.97l-3.39 3.42h-3v-3l3.42 -3.39" } })])])] : _vm._e(), _c("span", { staticClass: "btn-add-new btn-add-new-p-quotation", attrs: { "title": "Agregar nuevo proveedor" }, on: { "click": function($event) {
      $event.preventDefault();
      _vm.personRecordId = null;
      _vm.showDialogNewPerson = true;
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-user-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M16 19h6" } }), _c("path", { attrs: { "d": "M19 16v6" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h4" } })])])], 2)]), _c("td", { attrs: { "width": "30%" } }, [_c("div", { staticClass: "form-group mb-1 me-2" }, [_c("el-input", { model: { value: row.email, callback: function($$v) {
      _vm.$set(row, "email", $$v);
    }, expression: "row.email" } })], 1)]), index > 0 ? _c("td", { staticClass: "series-table-actions text-center", attrs: { "width": "15%" } }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancel(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])]) : _vm._e(), _c("br")]);
  }), _c("tr", [_c("td", { attrs: { "colspan": "3" } }, [_c("div", { staticClass: "col add-row-table mx-0", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddSupplier.apply(null, arguments);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-plus", attrs: { "data-v-d812ec56": "", "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "data-v-d812ec56": "", "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "data-v-d812ec56": "", "d": "M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" } }), _c("path", { attrs: { "data-v-d812ec56": "", "d": "M9 12h6" } }), _c("path", { attrs: { "data-v-d812ec56": "", "d": "M12 9v6" } })]), _vm._v(" Agregar ")])])])], 2)])])]), _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(0), _vm.form.items.length > 0 ? _c("tbody", _vm._l(_vm.form.items, function(row, index) {
    return _c("tr", { key: index, attrs: { "width": "100%" } }, [_c("td", { attrs: { "width": "50%" } }, [_vm._v(_vm._s(row.item.description))]), _c("td", { staticClass: "text-center", attrs: { "width": "15%" } }, [_vm._v(_vm._s(row.item.unit_type_id))]), _c("td", { staticClass: "text-end", attrs: { "width": "15%" } }, [_vm._v(_vm._s(row.quantity))]), _c("td", { staticClass: "text-end", attrs: { "width": "15%" } }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveItem(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0) : _vm._e()])])]), _c("div", { staticClass: "col-lg-12 col-md-6 d-flex flex-column align-items-start mt-0" }, [_c("div", { staticClass: "pb-2" }, [_c("button", { staticClass: "btn btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogAddItem = true;
  } } }, [_vm._v("+ Agregar Producto")])]), _vm.form.items.length > 0 ? _c("div", { staticClass: "total-rows" }, [_c("span", [_vm._v("Total de ítems: " + _vm._s(_vm.form.items.length))])]) : _vm._e()])])]), _c("div", { staticClass: "form-actions footer-card-default text-end mt-4 px-2 px-md-3 py-3" }, [_c("el-button", { staticClass: "second-buton btn btn-default second-buton-default", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _vm.form.items.length > 0 ? _c("el-button", { staticClass: "btn btn-primary btn-submit-default", attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v(_vm._s(_vm.button_text))]) : _vm._e()], 1)])])]) : _vm._e(), _vm.renderDialogAddItem ? _c("quotation-form-item", { attrs: { "showDialog": _vm.showDialogAddItem, "currency-type-id-active": _vm.form.currency_type_id, "exchange-rate-sale": _vm.form.exchange_rate_sale }, on: { "update:showDialog": function($event) {
    _vm.showDialogAddItem = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogAddItem = $event;
  }, "add": _vm.addRow, "closed": function($event) {
    _vm.renderDialogAddItem = _vm.showDialogAddItem;
  } } }) : _vm._e(), _c("person-form", { attrs: { "showDialog": _vm.showDialogNewPerson, "type": "suppliers", "external": true, "recordId": _vm.personRecordId, "document_type_id": _vm.form.document_type_id, "input_person": _vm.personFormInput }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewPerson = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewPerson = $event;
  } } }), _c("purchase-quotation-options", { attrs: { "showDialog": _vm.showDialogOptions, "recordId": _vm.purchaseQuotationNewId, "showGenerate": false, "isUpdate": _vm.propIsUpdate, "showClose": false }, on: { "update:showDialog": function($event) {
    _vm.showDialogOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOptions = $event;
  } } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", { staticClass: "table-titles-default", attrs: { "width": "100%" } }, [_c("th", { staticClass: "font-weight-bold", attrs: { "width": "50%" } }, [_vm._v("Descripción")]), _c("th", { staticClass: "text-center font-weight-bold", attrs: { "width": "15%" } }, [_vm._v("Unidad")]), _c("th", { staticClass: "text-end font-weight-bold", attrs: { "width": "15%" } }, [_vm._v("Cantidad")]), _c("th", { attrs: { "width": "15%" } })])]);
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
