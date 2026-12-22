function dispatchCredentialAlert(error) {
  if (!error)
    return null;
  if (typeof error === "string")
    return matchCredentialAlert(error);
  const text = `${error.mensaje || ""} ${error.descripcion || ""} ${error.message || ""}`;
  return matchCredentialAlert(text) || (error.codigo === "CREDENCIAL" ? error.mensaje : null);
}
function matchCredentialAlert(text) {
  if (text.includes("Client Secret"))
    return "Falta el Client Secret para enviar la guía a SUNAT.";
  if (text.includes("Client ID"))
    return "Debe configurar el Client ID en Entorno del sistema para enviar la guía a SUNAT.";
  if (text.includes("Soap Username") || text.includes("usuario SOL"))
    return "Falta el usuario SOL para enviar la guía a SUNAT.";
  if (text.includes("Soap Password") || text.includes("clave SOL"))
    return "Falta la clave SOL para enviar la guía a SUNAT.";
  return null;
}
export {
  dispatchCredentialAlert as d
};
