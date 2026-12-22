import { c as commonjsGlobal } from "./index-2203e924.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
var vuecontentloading = { exports: {} };
(function(module, exports) {
  !function(t, e) {
    module.exports = e();
  }("undefined" != typeof self ? self : commonjsGlobal, function() {
    return function(t) {
      function e(n) {
        if (r[n])
          return r[n].exports;
        var i = r[n] = { i: n, l: false, exports: {} };
        return t[n].call(i.exports, i, i.exports, e), i.l = true, i.exports;
      }
      var r = {};
      return e.m = t, e.c = r, e.d = function(t2, r2, n) {
        e.o(t2, r2) || Object.defineProperty(t2, r2, { configurable: false, enumerable: true, get: n });
      }, e.n = function(t2) {
        var r2 = t2 && t2.__esModule ? function() {
          return t2.default;
        } : function() {
          return t2;
        };
        return e.d(r2, "a", r2), r2;
      }, e.o = function(t2, e2) {
        return Object.prototype.hasOwnProperty.call(t2, e2);
      }, e.p = "", e(e.s = 11);
    }([function(t, e) {
      t.exports = function(t2, e2, r, n, i, a) {
        var s, o = t2 = t2 || {}, u = typeof t2.default;
        "object" !== u && "function" !== u || (s = t2, o = t2.default);
        var c = "function" == typeof o ? o.options : o;
        e2 && (c.render = e2.render, c.staticRenderFns = e2.staticRenderFns, c._compiled = true), r && (c.functional = true), i && (c._scopeId = i);
        var d;
        if (a ? (d = function(t3) {
          t3 = t3 || this.$vnode && this.$vnode.ssrContext || this.parent && this.parent.$vnode && this.parent.$vnode.ssrContext, t3 || "undefined" == typeof __VUE_SSR_CONTEXT__ || (t3 = __VUE_SSR_CONTEXT__), n && n.call(this, t3), t3 && t3._registeredComponents && t3._registeredComponents.add(a);
        }, c._ssrRegister = d) : n && (d = n), d) {
          var h = c.functional, l = h ? c.render : c.beforeCreate;
          h ? (c._injectStyles = d, c.render = function(t3, e3) {
            return d.call(e3), l(t3, e3);
          }) : c.beforeCreate = l ? [].concat(l, d) : [d];
        }
        return { esModule: s, exports: o, options: c };
      };
    }, function(t, e, r) {
      var n = r(2), i = r(12), a = r(0), s = a(n.a, i.a, false, null, null, null);
      e.a = s.exports;
    }, function(t, e, r) {
      var n = function(t2) {
        return /^#([A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$/.test(t2);
      };
      e.a = { name: "VueContentLoading", props: { rtl: { default: false, type: Boolean }, speed: { default: 2, type: Number }, width: { default: 400, type: Number }, height: { default: 130, type: Number }, primary: { type: String, default: "#f0f0f0", validator: n }, secondary: { type: String, default: "#e0e0e0", validator: n } }, computed: { viewbox: function() {
        return "0 0 " + this.width + " " + this.height;
      }, formatedSpeed: function() {
        return this.speed + "s";
      }, gradientId: function() {
        return "gradient-" + this._uid;
      }, clipPathId: function() {
        return "clipPath-" + this._uid;
      }, svg: function() {
        if (this.rtl)
          return { transform: "rotateY(180deg)" };
      }, rect: function() {
        return { style: { fill: "url(#" + this.gradientId + ")" }, clipPath: "url(#" + this.clipPathId + ")" };
      } } };
    }, function(t, e, r) {
      var n = r(1);
      e.a = { components: { VueContentLoading: n.a } };
    }, function(t, e, r) {
      var n = r(1);
      e.a = { components: { VueContentLoading: n.a } };
    }, function(t, e, r) {
      var n = r(1);
      e.a = { components: { VueContentLoading: n.a } };
    }, function(t, e, r) {
      var n = r(1);
      e.a = { components: { VueContentLoading: n.a } };
    }, function(t, e, r) {
      var n = r(1);
      e.a = { components: { VueContentLoading: n.a } };
    }, function(t, e, r) {
      var n = r(1);
      e.a = { components: { VueContentLoading: n.a }, props: { rows: { default: 5, type: Number } }, computed: { height: function() {
        return 21 * this.rows;
      } }, methods: { getYPos: function(t2, e2) {
        return e2 + 22 * (t2 - 1);
      } } };
    }, function(t, e, r) {
      var n = r(1);
      e.a = { components: { VueContentLoading: n.a }, props: { header: { default: true, type: Boolean }, rows: { default: 5, type: Number }, columns: { default: 4, type: Number } }, computed: { height: function() {
        return 30 * this.rows - 20;
      }, width: function() {
        return 20 * (this.columns - 1) + 10 + 100 * this.columns;
      } }, methods: { getXPos: function(t2) {
        return 5 + 100 * (t2 - 1) + 20 * (t2 - 1);
      }, getYPos: function(t2) {
        return 30 * (t2 - 1);
      } } };
    }, , function(t, e, r) {
      Object.defineProperty(e, "__esModule", { value: true });
      var n = r(1), i = r(13), a = r(15), s = r(17), o = r(19), u = r(21), c = r(23), d = r(25);
      r.d(e, "VclCode", function() {
        return i.a;
      }), r.d(e, "VclList", function() {
        return a.a;
      }), r.d(e, "VclTwitch", function() {
        return s.a;
      }), r.d(e, "VclFacebook", function() {
        return o.a;
      }), r.d(e, "VclInstagram", function() {
        return u.a;
      }), r.d(e, "VclBulletList", function() {
        return c.a;
      }), r.d(e, "VclTable", function() {
        return d.a;
      }), r.d(e, "VueContentLoading", function() {
        return n.a;
      }), e.default = n.a;
    }, function(t, e, r) {
      var n = function() {
        var t2 = this, e2 = t2.$createElement, r2 = t2._self._c || e2;
        return r2("svg", { style: t2.svg, attrs: { viewBox: t2.viewbox, preserveAspectRatio: "xMidYMid meet" } }, [r2("rect", { style: t2.rect.style, attrs: { "clip-path": t2.rect.clipPath, x: "0", y: "0", width: t2.width, height: t2.height } }), t2._v(" "), r2("defs", [r2("clipPath", { attrs: { id: t2.clipPathId } }, [t2._t("default", [r2("rect", { attrs: { x: "0", y: "0", rx: "5", ry: "5", width: "70", height: "70" } }), t2._v(" "), r2("rect", { attrs: { x: "80", y: "17", rx: "4", ry: "4", width: "300", height: "13" } }), t2._v(" "), r2("rect", { attrs: { x: "80", y: "40", rx: "3", ry: "3", width: "250", height: "10" } }), t2._v(" "), r2("rect", { attrs: { x: "0", y: "80", rx: "3", ry: "3", width: "350", height: "10" } }), t2._v(" "), r2("rect", { attrs: { x: "0", y: "100", rx: "3", ry: "3", width: "400", height: "10" } }), t2._v(" "), r2("rect", { attrs: { x: "0", y: "120", rx: "3", ry: "3", width: "360", height: "10" } })])], 2), t2._v(" "), r2("linearGradient", { attrs: { id: t2.gradientId } }, [r2("stop", { attrs: { offset: "0%", "stop-color": t2.primary } }, [r2("animate", { attrs: { attributeName: "offset", values: "-2; 1", dur: t2.formatedSpeed, repeatCount: "indefinite" } })]), t2._v(" "), r2("stop", { attrs: { offset: "50%", "stop-color": t2.secondary } }, [r2("animate", { attrs: { attributeName: "offset", values: "-1.5; 1.5", dur: t2.formatedSpeed, repeatCount: "indefinite" } })]), t2._v(" "), r2("stop", { attrs: { offset: "100%", "stop-color": t2.primary } }, [r2("animate", { attrs: { attributeName: "offset", values: "-1; 2", dur: t2.formatedSpeed, repeatCount: "indefinite" } })])], 1)], 1)]);
      }, i = [], a = { render: n, staticRenderFns: i };
      e.a = a;
    }, function(t, e, r) {
      var n = r(3), i = r(14), a = r(0), s = a(n.a, i.a, false, null, null, null);
      e.a = s.exports;
    }, function(t, e, r) {
      var n = function() {
        var t2 = this, e2 = t2.$createElement, r2 = t2._self._c || e2;
        return r2("vue-content-loading", t2._b({ attrs: { width: 300, height: 80 } }, "vue-content-loading", t2.$attrs, false), [r2("rect", { attrs: { x: "0", y: "0", rx: "3", ry: "3", width: "70", height: "10" } }), t2._v(" "), r2("rect", { attrs: { x: "80", y: "0", rx: "3", ry: "3", width: "100", height: "10" } }), t2._v(" "), r2("rect", { attrs: { x: "190", y: "0", rx: "3", ry: "3", width: "10", height: "10" } }), t2._v(" "), r2("rect", { attrs: { x: "15", y: "20", rx: "3", ry: "3", width: "130", height: "10" } }), t2._v(" "), r2("rect", { attrs: { x: "155", y: "20", rx: "3", ry: "3", width: "130", height: "10" } }), t2._v(" "), r2("rect", { attrs: { x: "15", y: "40", rx: "3", ry: "3", width: "90", height: "10" } }), t2._v(" "), r2("rect", { attrs: { x: "115", y: "40", rx: "3", ry: "3", width: "60", height: "10" } }), t2._v(" "), r2("rect", { attrs: { x: "185", y: "40", rx: "3", ry: "3", width: "60", height: "10" } }), t2._v(" "), r2("rect", { attrs: { x: "0", y: "60", rx: "3", ry: "3", width: "30", height: "10" } })]);
      }, i = [], a = { render: n, staticRenderFns: i };
      e.a = a;
    }, function(t, e, r) {
      var n = r(4), i = r(16), a = r(0), s = a(n.a, i.a, false, null, null, null);
      e.a = s.exports;
    }, function(t, e, r) {
      var n = function() {
        var t2 = this, e2 = t2.$createElement, r2 = t2._self._c || e2;
        return r2("vue-content-loading", t2._b({ attrs: { width: 300, height: 120 } }, "vue-content-loading", t2.$attrs, false), [r2("rect", { attrs: { x: "0", y: "0", rx: "3", ry: "3", width: "250", height: "10" } }), t2._v(" "), r2("rect", { attrs: { x: "20", y: "20", rx: "3", ry: "3", width: "220", height: "10" } }), t2._v(" "), r2("rect", { attrs: { x: "20", y: "40", rx: "3", ry: "3", width: "170", height: "10" } }), t2._v(" "), r2("rect", { attrs: { x: "0", y: "60", rx: "3", ry: "3", width: "250", height: "10" } }), t2._v(" "), r2("rect", { attrs: { x: "20", y: "80", rx: "3", ry: "3", width: "200", height: "10" } }), t2._v(" "), r2("rect", { attrs: { x: "20", y: "100", rx: "3", ry: "3", width: "80", height: "10" } })]);
      }, i = [], a = { render: n, staticRenderFns: i };
      e.a = a;
    }, function(t, e, r) {
      var n = r(5), i = r(18), a = r(0), s = a(n.a, i.a, false, null, null, null);
      e.a = s.exports;
    }, function(t, e, r) {
      var n = function() {
        var t2 = this, e2 = t2.$createElement, r2 = t2._self._c || e2;
        return r2("vue-content-loading", t2._b({ attrs: { width: 300, height: 225 } }, "vue-content-loading", t2.$attrs, false), [r2("rect", { attrs: { x: "0", y: "0", rx: "3", ry: "3", width: "300", height: "170" } }), t2._v(" "), r2("rect", { attrs: { x: "0", y: "180", rx: "2", ry: "2", width: "35", height: "45" } }), t2._v(" "), r2("rect", { attrs: { x: "45", y: "180", rx: "2", ry: "2", width: "150", height: "15" } }), t2._v(" "), r2("rect", { attrs: { x: "45", y: "203", rx: "2", ry: "2", width: "100", height: "10" } })]);
      }, i = [], a = { render: n, staticRenderFns: i };
      e.a = a;
    }, function(t, e, r) {
      var n = r(6), i = r(20), a = r(0), s = a(n.a, i.a, false, null, null, null);
      e.a = s.exports;
    }, function(t, e, r) {
      var n = function() {
        var t2 = this, e2 = t2.$createElement, r2 = t2._self._c || e2;
        return r2("vue-content-loading", t2._b({}, "vue-content-loading", t2.$attrs, false), [r2("rect", { attrs: { x: "0", y: "0", rx: "5", ry: "5", width: "70", height: "70" } }), t2._v(" "), r2("rect", { attrs: { x: "80", y: "17", rx: "4", ry: "4", width: "300", height: "13" } }), t2._v(" "), r2("rect", { attrs: { x: "80", y: "40", rx: "3", ry: "3", width: "250", height: "10" } }), t2._v(" "), r2("rect", { attrs: { x: "0", y: "80", rx: "3", ry: "3", width: "350", height: "10" } }), t2._v(" "), r2("rect", { attrs: { x: "0", y: "100", rx: "3", ry: "3", width: "400", height: "10" } }), t2._v(" "), r2("rect", { attrs: { x: "0", y: "120", rx: "3", ry: "3", width: "360", height: "10" } })]);
      }, i = [], a = { render: n, staticRenderFns: i };
      e.a = a;
    }, function(t, e, r) {
      var n = r(7), i = r(22), a = r(0), s = a(n.a, i.a, false, null, null, null);
      e.a = s.exports;
    }, function(t, e, r) {
      var n = function() {
        var t2 = this, e2 = t2.$createElement, r2 = t2._self._c || e2;
        return r2("vue-content-loading", t2._b({ attrs: { height: 480 } }, "vue-content-loading", t2.$attrs, false), [r2("circle", { attrs: { cx: "30", cy: "30", r: "30" } }), t2._v(" "), r2("rect", { attrs: { x: "75", y: "13", rx: "4", ry: "4", width: "100", height: "13" } }), t2._v(" "), r2("rect", { attrs: { x: "75", y: "37", rx: "4", ry: "4", width: "50", height: "8" } }), t2._v(" "), r2("rect", { attrs: { x: "0", y: "70", rx: "5", ry: "5", width: "400", height: "400" } })]);
      }, i = [], a = { render: n, staticRenderFns: i };
      e.a = a;
    }, function(t, e, r) {
      var n = r(8), i = r(24), a = r(0), s = a(n.a, i.a, false, null, null, null);
      e.a = s.exports;
    }, function(t, e, r) {
      var n = function() {
        var t2 = this, e2 = t2.$createElement, r2 = t2._self._c || e2;
        return r2("vue-content-loading", t2._b({ attrs: { width: 230, height: t2.height } }, "vue-content-loading", t2.$attrs, false), [t2._l(t2.rows, function(e3) {
          return [r2("circle", { key: e3 + "_c", attrs: { cx: "8", cy: t2.getYPos(e3, 8), r: "8" } }), t2._v(" "), r2("rect", { key: e3 + "_r", attrs: { x: "22", y: t2.getYPos(e3, 3), rx: "3", ry: "3", width: "200", height: "9" } })];
        })], 2);
      }, i = [], a = { render: n, staticRenderFns: i };
      e.a = a;
    }, function(t, e, r) {
      var n = r(9), i = r(26), a = r(0), s = a(n.a, i.a, false, null, null, null);
      e.a = s.exports;
    }, function(t, e, r) {
      var n = function() {
        var t2 = this, e2 = t2.$createElement, r2 = t2._self._c || e2;
        return r2("vue-content-loading", t2._b({ attrs: { width: t2.width, height: t2.height } }, "vue-content-loading", t2.$attrs, false), [t2._l(t2.rows, function(e3) {
          return [t2._l(t2.columns, function(n2) {
            return [r2("rect", { key: e3 + "_" + n2, attrs: { x: t2.getXPos(n2), y: t2.getYPos(e3), rx: "3", ry: "3", width: 100, height: "10" } })];
          }), t2._v(" "), e3 < t2.rows ? r2("rect", { key: e3 + "_l", attrs: { x: "0", y: t2.getYPos(e3) + 20, width: t2.width, height: "1" } }) : t2._e()];
        })], 2);
      }, i = [], a = { render: n, staticRenderFns: i };
      e.a = a;
    }]);
  });
})(vuecontentloading);
var vuecontentloadingExports = vuecontentloading.exports;
const _sfc_main = {
  props: {
    hideCircle: Boolean,
    radius: Number,
    rows: Number,
    columns: Number
  },
  components: { VclTable: vuecontentloadingExports.VclTable, VueContentLoading: vuecontentloadingExports.VueContentLoading },
  data() {
    return {};
  },
  computed: {},
  created() {
  },
  methods: {}
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("vcl-table", { attrs: { "rows": _vm.rows, "columns": _vm.columns } }), !_vm.hideCircle ? [_c("br"), _c("br"), _c("vue-content-loading", _vm._b({ attrs: { "width": 100, "height": 100 } }, "vue-content-loading", _vm.$attrs, false), [_c("circle", { attrs: { "cx": "50%", "cy": "50%", "r": _vm.radius } })])] : _vm._e()], 2);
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
const LoaderGraph = __component__.exports;
export {
  LoaderGraph as L,
  vuecontentloadingExports as v
};
