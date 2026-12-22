import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const configuration_vue_vue_type_style_index_0_scoped_aa4f9072_lang = "";
const _sfc_main = {
  data() {
    return {
      resource: "cuenta",
      plans: [],
      current_plan_id: null,
      loading_plans: true,
      loading_change: false,
      selected_plan_id: null
    };
  },
  async created() {
    await this.loadPlans();
  },
  computed: {
    currentPlan() {
      return this.plans.find((p) => p.id === this.current_plan_id) || null;
    }
  },
  methods: {
    async loadPlans() {
      this.loading_plans = true;
      try {
        const { data } = await this.$http.get(`/${this.resource}/plan_change/tables`);
        this.plans = data.plans || [];
        this.current_plan_id = data.current_plan_id;
      } catch (err) {
        this.$message.error("No se pudieron cargar los planes");
      } finally {
        this.loading_plans = false;
      }
    },
    isPopular(plan) {
      return !!plan.is_popular;
    },
    isDowngrade(plan) {
      if (!this.currentPlan)
        return false;
      if (plan.id === this.current_plan_id)
        return false;
      return Number(plan.pricing) < Number(this.currentPlan.pricing);
    },
    async selectPlan(plan) {
      const confirmed = await this.$confirm(
        `¿Confirmas el cambio al plan ${plan.name} por S/. ${plan.pricing}/mes? Serás redirigido al checkout para completar el pago.`,
        "Confirmar cambio de plan",
        {
          confirmButtonText: "Continuar al pago",
          cancelButtonText: "Cancelar",
          type: "info"
        }
      ).catch(() => false);
      if (!confirmed)
        return;
      this.loading_change = true;
      this.selected_plan_id = plan.id;
      try {
        const { data } = await this.$http.post(`/${this.resource}/plan_change/order`, {
          plan_id: plan.id
        });
        if (data.success && data.payment_url) {
          window.location.href = data.payment_url;
        } else {
          this.$message.error(data.message || "No se pudo crear la orden de pago");
        }
      } catch (err) {
        const msg = err.response && err.response.data && err.response.data.message ? err.response.data.message : "No se pudo crear la orden de pago";
        this.$message.error(msg);
      } finally {
        this.loading_change = false;
        this.selected_plan_id = null;
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm._m(0), _c("div", { staticClass: "card" }, [_vm._m(1), _c("div", { staticClass: "card-body" }, [_c("p", { staticClass: "plans-intro" }, [_vm._v("Selecciona un plan")]), _vm.loading_plans ? _c("div", { staticClass: "text-center py-4" }, [_c("i", { staticClass: "el-icon-loading" }), _vm._v(" Cargando planes... ")]) : _c("div", { staticClass: "plans-grid" }, _vm._l(_vm.plans, function(plan) {
    return _c("div", { key: plan.id, staticClass: "plan-card", class: {
      "plan-card--current": plan.id === _vm.current_plan_id,
      "plan-card--popular": _vm.isPopular(plan)
    } }, [_vm.isPopular(plan) ? _c("span", { staticClass: "plan-card__badge" }, [_vm._v("Popular")]) : _vm._e(), _c("div", { staticClass: "plan-card__head" }, [_c("h5", { staticClass: "plan-card__name" }, [_vm._v(_vm._s(plan.name))]), _c("div", { staticClass: "plan-card__price" }, [_c("span", { staticClass: "plan-card__currency" }, [_vm._v("S/.")]), _c("span", { staticClass: "plan-card__amount" }, [_vm._v(_vm._s(plan.pricing))]), _c("span", { staticClass: "plan-card__period" }, [_vm._v("/mes")])])]), _c("ul", { staticClass: "plan-card__features" }, [_c("li", [_c("span", [_vm._v("Establecimientos")]), _c("strong", [_vm._v(_vm._s(plan.establishments_unlimited ? "Ilimitado" : plan.establishments_limit))])]), _c("li", [_c("span", [_vm._v("Documentos")]), _c("strong", [_vm._v(_vm._s(plan.limit_documents == 0 ? "Ilimitado" : plan.limit_documents))])]), _c("li", [_c("span", [_vm._v("Usuarios")]), _c("strong", [_vm._v(_vm._s(plan.limit_users == 0 ? "Ilimitado" : plan.limit_users))])]), _c("li", [_c("span", [_vm._v("Ventas mensuales")]), _c("strong", [_vm._v(_vm._s(plan.sales_unlimited ? "Ilimitado" : "S/. " + plan.sales_limit))])])]), plan.id === _vm.current_plan_id ? _c("button", { staticClass: "plan-card__btn plan-card__btn--current", attrs: { "disabled": "" } }, [_vm._v("Plan actual")]) : _vm.isDowngrade(plan) ? _c("button", { staticClass: "plan-card__btn plan-card__btn--current", attrs: { "disabled": "", "title": "Para bajar de plan, contacta a soporte" } }, [_vm._v("No disponible")]) : _c("button", { staticClass: "plan-card__btn", class: { "plan-card__btn--filled": _vm.isPopular(plan) }, attrs: { "disabled": _vm.loading_change }, on: { "click": function($event) {
      return _vm.selectPlan(plan);
    } } }, [_vm._v(_vm._s(_vm.loading_change && _vm.selected_plan_id === plan.id ? "Procesando..." : "Seleccionar"))]), _vm.isDowngrade(plan) ? _c("small", { staticClass: "plan-card__hint" }, [_vm._v(" Contacta a soporte para bajar de plan ")]) : _vm._e()]);
  }), 0)])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pr-0" }, [_c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Pagos")])])]), _c("div", { staticClass: "right-wrapper pull-right" })]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Tipo de Plan de la Empresa")])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "aa4f9072",
  null,
  null
);
const configuration = __component__.exports;
export {
  configuration as default
};
