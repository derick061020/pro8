import { V as Vue } from "./vue.esm-79369350.js";
import { a as axios } from "./index-2203e924.js";
import { _ as _default, l as locale, E as ElementUI, h as hooks } from "./index-9013fab9.js";
import ClaimsBookForm from "./claim_form-7ba841f2.js";
import "./_plugin-vue2_normalizer-9c6b8b3d.js";
_default.el.select.noData = "No se encontraron resultados";
_default.el.table.emptyText = "No se encontraron resultados";
_default.el.cascader.noData = "No se encontraron resultados";
_default.el.empty.description = "No se encontraron resultados";
locale.use(_default);
Vue.use(ElementUI, { size: "small" });
window.moment = hooks;
axios.defaults.headers.common["X-Requested-With"] = "XMLHttpRequest";
const token = document.head.querySelector('meta[name="csrf-token"]');
if (token) {
  axios.defaults.headers.common["X-CSRF-TOKEN"] = token.content;
}
Vue.prototype.$http = axios;
Vue.prototype.$eventHub = new Vue();
Vue.component("tenant-claims-book-form", ClaimsBookForm);
const el = document.getElementById("main-wrapper");
if (el) {
  new Vue({
    el,
    // Exponer el color resuelto (URL param o localStorage) para que el template lo use como prop
    data: {
      widgetColor: window.widgetColor || "#18181b"
    }
  });
}
