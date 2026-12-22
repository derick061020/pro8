import { V as Vue } from "./vue.esm-79369350.js";
const state = Vue.observable({
  loaded: false,
  soap_type_id: null,
  soap_send_id: null,
  send_document_to_pse: false
});
let loading = null;
const companyEnvironment = state;
function setCompanyEnvironment(values = {}) {
  ["soap_type_id", "soap_send_id", "send_document_to_pse"].forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(values, key)) {
      state[key] = key === "send_document_to_pse" ? Boolean(values[key]) : values[key];
    }
  });
  state.loaded = true;
}
function loadCompanyEnvironment(http) {
  if (!loading) {
    loading = http.get("/companies/record").then((response) => {
      const record = response.data && response.data.data ? response.data.data : {};
      setCompanyEnvironment(record);
    }).catch((error) => {
      loading = null;
      state.loaded = true;
      console.error(error);
    });
  }
  return loading;
}
function usesOse(send_id = state.soap_send_id) {
  return ["02", "04"].includes(String(send_id));
}
export {
  companyEnvironment as c,
  loadCompanyEnvironment as l,
  setCompanyEnvironment as s,
  usesOse as u
};
