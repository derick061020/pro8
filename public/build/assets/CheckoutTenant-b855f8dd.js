import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: {
    form: {
      type: Object,
      required: true
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      resource: "/payment-gateway",
      type: null,
      up: false,
      isTenant: false
    };
  },
  computed: {
    customer() {
      return this.form.customer || {};
    },
    _form() {
      if (this.type === "izipay") {
        return {
          amount: this.form.amount,
          currency: this.form.currency,
          orderId: this.form.order_id,
          _customer: this.form.customer,
          customer: {
            email: this.customer.email,
            billingDetails: {
              firstName: this.customer.name,
              lastName: this.customer.lastName,
              phoneNumber: this.customer.phone
            }
          }
        };
      } else if (this.type === "culqi") {
        return {
          amount: this.form.amount,
          _customer: this.form.customer,
          currency: this.form.currency,
          title: this.form.description,
          email: this.customer.email,
          order: this.form.order_id
        };
      } else if (this.type === "mercadopago") {
        return {
          amount: this.form.amount,
          _customer: this.form.customer,
          currency: this.form.currency,
          description: this.form.description,
          orderId: this.form.order_id,
          customer: {
            name: this.customer.name,
            email: this.customer.email
          }
        };
      }
      return {};
    }
  },
  created() {
    this.enabledCheckout();
  },
  methods: {
    enabledCheckout() {
      this.$http.get(`${this.resource}/enabled-checkout?isTenant=true`).then((response) => {
        this.type = response.data.checkout;
        this.isTenant = response.data.is_tenant;
        this.up = true;
      });
    },
    submitChild(data) {
      this.$emit("submit", data);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm.type === "izipay" && _vm.up ? _c("tenant-checkout-izipay", { attrs: { "isTenant": true, "form": _vm._form, "disabled": _vm.disabled }, on: { "submit": _vm.submitChild } }) : _vm.type === "culqi" && _vm.up ? _c("tenant-checkout-culqi", { attrs: { "isTenant": true, "form": _vm._form, "disabled": _vm.disabled }, on: { "submit": _vm.submitChild } }) : _vm.type === "mercadopago" && _vm.up ? _c("tenant-checkout-mercadopago", { attrs: { "isTenant": true, "form": _vm._form, "disabled": _vm.disabled }, on: { "submit": _vm.submitChild } }) : _vm._e()], 1);
};
var _sfc_staticRenderFns = [];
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
const CheckoutTenant = __component__.exports;
export {
  CheckoutTenant as default
};
