import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: {
    form: {
      type: Object,
      required: true
    },
    from: {
      type: String,
      default: "admin"
    }
  },
  data() {
    return {
      resource: "/payment-gateway",
      type: null,
      _form: {},
      up: false,
      isTenant: false
    };
  },
  created() {
    this.enabledCheckout();
    this.transform();
  },
  methods: {
    enabledCheckout() {
      this.$http.get(`${this.resource}/enabled-checkout`).then((response) => {
        this.type = response.data.checkout;
        this.isTenant = response.data.is_tenant;
        this.transform();
        this.up = true;
        this.$emit("loaded", this.type);
      }).catch(() => {
        this.type = null;
        this.up = true;
        this.$emit("loaded", null);
      });
    },
    transform() {
      if (this.type === "izipay") {
        this._form = {
          amount: this.form.amount,
          currency: this.form.currency,
          orderId: this.form.order_id,
          customer: {
            email: this.form.customer.email,
            billingDetails: {
              firstName: this.form.customer.name,
              lastName: this.form.customer.lastName,
              phoneNumber: this.form.customer.phone
            }
          }
        };
      } else if (this.type === "culqi") {
        this._form = {
          amount: this.form.amount,
          currency: this.form.currency,
          title: this.form.description,
          email: this.form.customer.email,
          order: this.form.order_id
        };
      } else if (this.type === "mercadopago") {
        this._form = {
          amount: this.form.amount,
          currency: this.form.currency,
          description: this.form.description,
          orderId: this.form.order_id || this.form.orderId,
          customer: {
            name: this.form.customer.name,
            email: this.form.customer.email
          }
        };
      }
    },
    submitChild(data) {
      this.$emit("submit", data);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm.from === "admin" ? [_vm.type === "culqi" && _vm.up ? _c("system-checkout-culqi", { attrs: { "form": _vm._form }, on: { "submit": _vm.submitChild } }) : _vm.type === "izipay" && _vm.up ? _c("system-checkout-izipay", { attrs: { "form": _vm._form }, on: { "submit": _vm.submitChild } }) : _vm.type === "mercadopago" && _vm.up ? _c("system-checkout-mercadopago", { attrs: { "form": _vm._form }, on: { "submit": _vm.submitChild } }) : _vm._e()] : [_vm.type === "izipay" && _vm.up ? _c("tenant-checkout-izipay", { attrs: { "form": _vm._form }, on: { "submit": _vm.submitChild } }) : _vm.type === "culqi" && _vm.up ? _c("tenant-checkout-culqi", { attrs: { "form": _vm._form }, on: { "submit": _vm.submitChild } }) : _vm.type === "mercadopago" && _vm.up ? _c("tenant-checkout-mercadopago", { attrs: { "form": _vm._form }, on: { "submit": _vm.submitChild } }) : _vm._e()]], 2);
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
const CheckoutAdmin = __component__.exports;
export {
  CheckoutAdmin as default
};
