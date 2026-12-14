import Vue from 'vue'

/**
 * Estado del entorno de envío de la empresa, compartido entre las fichas de la
 * página de empresa (Entorno del sistema, Certificado, Servicio PSE, Datos de
 * la empresa). Cada ficha es un componente independiente del blade, así que
 * este módulo es el punto común.
 *
 * Refleja lo GUARDADO: se carga una vez desde companies/record y solo cambia
 * cuando una ficha guarda con éxito, no mientras el usuario edita un select.
 */
const state = Vue.observable({
    loaded: false,
    soap_type_id: null,
    soap_send_id: null,
    send_document_to_pse: false,
})

let loading = null

export const companyEnvironment = state

export function setCompanyEnvironment(values = {}) {
    ['soap_type_id', 'soap_send_id', 'send_document_to_pse'].forEach(key => {
        if (Object.prototype.hasOwnProperty.call(values, key)) {
            state[key] = key === 'send_document_to_pse' ? Boolean(values[key]) : values[key]
        }
    })
    state.loaded = true
}

export function loadCompanyEnvironment(http) {
    if (!loading) {
        loading = http.get('/companies/record')
            .then(response => {
                const record = response.data && response.data.data ? response.data.data : {}
                setCompanyEnvironment(record)
            })
            .catch(error => {
                // Sin estado no se oculta nada: se muestra todo como antes y se permite reintentar
                loading = null
                state.loaded = true
                console.error(error)
            })
    }

    return loading
}

/** Con PSE el proveedor firma y envía: no se usan certificado ni credenciales de envío */
export function usesPse() {
    return state.send_document_to_pse
}

export function usesOse(send_id = state.soap_send_id) {
    return ['02', '04'].includes(String(send_id))
}
