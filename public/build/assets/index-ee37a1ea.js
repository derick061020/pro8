import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  data() {
    return {
      resource: "item-affectations-igv",
      records: [],
      affectation_types: [
        { id: "1", description: "Gravado (afecto a IGV)" },
        { id: "2", description: "Exonerado" },
        { id: "3", description: "Inafecto" },
        { id: "4", description: "Exportación" }
      ],
      isVisible: false,
      search: {
        description: "",
        type: null
      }
    };
  },
  computed: {
    groups() {
      const groups = this.affectation_types.map((type) => ({ ...type, items: [] }));
      const others = { id: "others", description: "Otros", items: [] };
      const description = this.normalizeText(this.search.description);
      this.records.forEach((row, index2) => {
        const type = String(row.id).charAt(0);
        if (this.search.type && type !== this.search.type)
          return;
        if (!this.normalizeText(row.description).includes(description))
          return;
        const group = groups.find((group2) => group2.id === type) || others;
        group.items.push({ row, index: index2 });
      });
      return groups.concat(others).filter((group) => group.items.length > 0);
    }
  },
  created() {
    this.getRecords();
  },
  methods: {
    toggleInformation() {
      this.isVisible = !this.isVisible;
    },
    normalizeText(text) {
      return (text || "").toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    },
    getRecords() {
      this.$http.get(`${this.resource}/records`).then((response) => {
        this.records = response.data;
      }).catch((error) => {
        console.error(error);
      });
    },
    changeActive(index2) {
      const record = this.records[index2];
      const active = Number(record.active);
      this.$http.get(`${this.resource}/active/${record.id}/${active}`).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
          record.active = !record.active;
        }
      }).catch((error) => {
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm._m(0), _c("div", { staticClass: "card tab-content-default row-new" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "btn-filter-content px-1" }, [_c("el-button", { staticClass: "btn-show-filter mb-2", class: { shift: _vm.isVisible }, attrs: { "type": "secondary" }, on: { "click": _vm.toggleInformation } }, [_vm._v(" " + _vm._s(_vm.isVisible ? "Ocultar filtros" : "Mostrar filtros") + " ")])], 1), _vm.isVisible ? _c("div", { staticClass: "row mt-2 mt-md-0 mb-3 mx-0" }, [_c("div", { staticClass: "col-12 col-md-6 col-lg-4" }, [_c("el-input", { attrs: { "placeholder": "Buscar por descripción", "prefix-icon": "el-icon-search", "clearable": "" }, model: { value: _vm.search.description, callback: function($$v) {
    _vm.$set(_vm.search, "description", $$v);
  }, expression: "search.description" } })], 1), _c("div", { staticClass: "col-12 col-md-4 col-lg-3 mt-2 mt-md-0" }, [_c("el-select", { attrs: { "placeholder": "Todos los tipos", "clearable": "" }, model: { value: _vm.search.type, callback: function($$v) {
    _vm.$set(_vm.search, "type", $$v);
  }, expression: "search.type" } }, _vm._l(_vm.affectation_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1)], 1)]) : _vm._e(), _c("div", { staticClass: "col-md-12" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(1), _c("tbody", [_vm.records.length > 0 && _vm.groups.length === 0 ? _c("tr", [_c("td", { staticClass: "text-center", attrs: { "colspan": "3" } }, [_vm._v("No se encontraron afectaciones")])]) : _vm._e(), _vm._l(_vm.groups, function(group) {
    return [_c("tr", { key: `group-${group.id}`, staticClass: "table-titles-default" }, [_c("th", { staticClass: "text-uppercase bg-light", attrs: { "colspan": "3" } }, [_vm._v(_vm._s(group.description))])]), _vm._l(group.items, function(item) {
      return _c("tr", { key: item.index }, [_c("td", [_vm._v(_vm._s(item.row.id))]), _c("td", { staticClass: "text-start" }, [_c("el-switch", { on: { "change": function($event) {
        return _vm.changeActive(item.index);
      } }, model: { value: item.row.active, callback: function($$v) {
        _vm.$set(item.row, "active", $$v);
      }, expression: "item.row.active" } })], 1), _c("td", [_vm._v(_vm._s(item.row.description))])]);
    })];
  })], 2)])])])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Listado de afectación para productos ")])])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Código")]), _c("th", { staticClass: "text-start" }, [_vm._v("Activo")]), _c("th", [_vm._v("Descripción")])])]);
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
const index = __component__.exports;
export {
  index as default
};
