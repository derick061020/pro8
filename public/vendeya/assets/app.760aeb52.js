import _sfc_main$1 from "./AppLayout.cf316fa6.js";
import { b as defineComponent, a5 as useRoute, x as resolveComponent, f as openBlock, v as createBlock, B as withCtx, w as createVNode, T as Transition, s as resolveDynamicComponent, Z as unref } from "./vendor.fedb494b.js";
import "./VButton.652282c7.js";
import "./plugin-vue_export-helper.5a098b48.js";
import "./VIconButton.d9a6fc6e.js";
import "./index.4a9e8150.js";
import "./IsotipoMozoOficial.484f0a60.js";
import "./VModal.0c148a87.js";
import "./VControl.bdef5bc7.js";
import "./VField.b5b19aa1.js";
import "./masterService.dd011649.js";
import "./VDropdown.98148b81.js";
var block0 = {};
const _sfc_main = /* @__PURE__ */ defineComponent({
  setup(__props) {
    const route = useRoute();
    return (_ctx, _cache) => {
      const _component_RouterView = resolveComponent("RouterView");
      const _component_AppLayout = _sfc_main$1;
      return openBlock(), createBlock(_component_AppLayout, null, {
        default: withCtx(() => [
          createVNode(_component_RouterView, null, {
            default: withCtx(({ Component }) => [
              createVNode(Transition, {
                name: "fade-fast",
                mode: "out-in"
              }, {
                default: withCtx(() => [
                  (openBlock(), createBlock(resolveDynamicComponent(Component), {
                    key: unref(route).fullPath
                  }))
                ]),
                _: 2
              }, 1024)
            ]),
            _: 1
          })
        ]),
        _: 1
      });
    };
  }
});
if (typeof block0 === "function")
  block0(_sfc_main);
export { _sfc_main as default };
