// Comparte una petición GET mientras está en curso: si varios componentes de la
// misma página piden la misma URL a la vez (p. ej. al montar el layout), se hace
// una sola llamada. Cada llamador recibe su propia copia de response.data, para
// que modificarla no afecte a los demás. No guarda nada al terminar: la siguiente
// llamada vuelve a pedir al servidor (los datos pueden haber cambiado).
const inFlight = {}

export function sharedGet(http, url) {
    if (!inFlight[url]) {
        inFlight[url] = http.get(url).finally(() => {
            delete inFlight[url]
        })
    }
    return inFlight[url].then((response) => ({
        ...response,
        data: response.data === undefined ? response.data : JSON.parse(JSON.stringify(response.data)),
    }))
}
