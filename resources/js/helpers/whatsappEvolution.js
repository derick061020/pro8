import Vue from 'vue'

/**
 * ¿Está activo el envío por WhatsApp (Evolution)? Se pregunta al servidor una
 * sola vez por página: la configuración del store vive en localStorage y puede
 * estar desactualizada.
 */
export const evolutionState = Vue.observable({enabled: false})

let pending = null

export function loadEvolutionState(http) {
    if (!pending) {
        pending = http.get('/whatsapp-evolution/enabled')
            .then(({data}) => {
                evolutionState.enabled = !!(data && data.enabled)
            })
            .catch(() => {
                evolutionState.enabled = false
            })
    }
    return pending
}
