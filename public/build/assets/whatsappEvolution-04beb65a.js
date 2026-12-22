import { V as Vue } from "./vue.esm-79369350.js";
const evolutionState = Vue.observable({ enabled: false });
let pending = null;
function loadEvolutionState(http) {
  if (!pending) {
    pending = http.get("/whatsapp-evolution/enabled").then(({ data }) => {
      evolutionState.enabled = !!(data && data.enabled);
    }).catch(() => {
      evolutionState.enabled = false;
    });
  }
  return pending;
}
export {
  evolutionState as e,
  loadEvolutionState as l
};
