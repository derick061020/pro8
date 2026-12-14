import moment from 'moment'

// Fechas de la guía de remisión. SUNAT rechaza la guía si la fecha de emisión
// no es la del día del envío, y el traslado no puede ser anterior a la emisión.
//
// "Hoy" sale del reloj del servidor (hora de Lima): con la PC en otra zona
// horaria o con la fecha mal, moment() daba otro día (p. ej. desde las 7 p. m.
// con la PC en UTC ya era "mañana").

let clockOffsetMs = 0
let serverUtcOffset = null

// server_clock de /dispatches/tables: { timestamp, utc_offset }
export function syncServerClock(serverClock) {
    if (!serverClock || !serverClock.timestamp) return
    clockOffsetMs = serverClock.timestamp * 1000 - Date.now()
    serverUtcOffset = (serverClock.utc_offset === undefined) ? null : serverClock.utc_offset
}

const now = () => {
    const m = moment(Date.now() + clockOffsetMs)
    return serverUtcOffset === null ? m : m.utcOffset(serverUtcOffset)
}

export const todayDate = () => now().format('YYYY-MM-DD')

export const nowTime = () => now().format('HH:mm:ss')

// Emisión hoy y traslado no anterior a hoy. Para guías generadas desde otro
// documento o editadas: no deben arrastrar la fecha del documento de origen.
export function setFreshDispatchDates(form) {
    const today = todayDate()
    form.date_of_issue = today
    form.time_of_issue = nowTime()
    if (!form.date_of_shipping || form.date_of_shipping < today) {
        form.date_of_shipping = today
    }
    return today
}

// Tras sincronizar con el servidor: corrige las fechas que se pusieron solas
// con el reloj de la PC (las que el usuario no cambió).
export function resyncAutoDispatchDates(form, autoDate) {
    if (!autoDate || form.date_of_issue !== autoDate) return autoDate
    const today = todayDate()
    if (form.date_of_shipping === autoDate || !form.date_of_shipping || form.date_of_shipping < today) {
        form.date_of_shipping = today
    }
    form.date_of_issue = today
    form.time_of_issue = nowTime()
    return today
}

// Al guardar: si el formulario quedó abierto desde otro día y la fecha de
// emisión sigue siendo la que se puso sola (autoDate), pasarla a hoy. La hora
// siempre es la del momento de guardar.
export function refreshStaleDispatchDates(form, autoDate) {
    const today = todayDate()
    form.time_of_issue = nowTime()
    if (autoDate && form.date_of_issue === autoDate && autoDate !== today) {
        form.date_of_issue = today
        if (!form.date_of_shipping || form.date_of_shipping === autoDate || form.date_of_shipping < today) {
            form.date_of_shipping = today
        }
        return today
    }
    return autoDate
}
