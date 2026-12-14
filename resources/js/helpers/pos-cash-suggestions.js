// Denominaciones de circulación del sol, expresadas en céntimos.
// https://www.bcrp.gob.pe/docs/Publicaciones/Memoria/2024/memoria-bcrp-2024.pdf
const DENOMINATIONS = [20000, 10000, 5000, 2000, 1000, 500, 200, 100, 50, 20, 10]

function breakdown(amount) {
    let remaining = amount
    const pieces = []
    for (const denomination of DENOMINATIONS) {
        const count = Math.floor(remaining / denomination)
        if (count) pieces.push({ denomination: denomination / 100, count })
        remaining %= denomination
    }
    return pieces
}

/** Aproximaciones cercanas y una opción con pocas piezas; nunca cambia la deuda. */
export function cashSuggestions(total, currency = 'PEN') {
    const cents = Math.round(Number(total) * 100)
    if (currency !== 'PEN' || !Number.isSafeInteger(cents) || cents <= 0) return []

    // La escala del total manda, aunque tenga decimales: para S/336.50
    // sugerimos S/340, S/350 y S/400, sin aproximaciones con céntimos.
    const minimumStep = cents >= 5000 ? 1000
        : cents >= 1000 ? 500
        : cents >= 100 ? 100
        : 10
    const maximumChange = Math.max(minimumStep, 1000, Math.ceil(cents / 4))
    const candidates = new Map()
    const addCandidate = amount => {
        if (!Number.isSafeInteger(amount) || candidates.has(amount)) return
        const pieces = breakdown(amount)
        candidates.set(amount, {
            amount: amount / 100,
            pieces,
            pieceCount: pieces.reduce((sum, piece) => sum + piece.count, 0),
        })
    }
    for (const denomination of DENOMINATIONS) {
        if (denomination < minimumStep) continue
        const amount = (Math.floor(cents / denomination) + 1) * denomination
        if (amount - cents <= maximumChange) addCandidate(amount)
    }

    // Varios billetes pueden dar el mismo importe. Completar con los siguientes
    // montos redondos mantiene tres opciones distintas, además de Importe exacto.
    const nextAmount = (Math.floor(cents / minimumStep) + 1) * minimumStep
    for (let offset = 0; candidates.size < 3 && offset < 5; offset++) {
        addCandidate(nextAmount + offset * minimumStep)
    }

    const nearest = [...candidates.values()].sort((a, b) => a.amount - b.amount)
    if (nearest.length <= 3) return nearest
    const simplest = [...nearest].sort((a, b) => a.pieceCount - b.pieceCount || a.amount - b.amount)[0]
    return [...new Set([...nearest.slice(0, 2), simplest])]
        .concat(nearest.filter(option => option !== simplest && !nearest.slice(0, 2).includes(option)))
        .slice(0, 3)
        .sort((a, b) => a.amount - b.amount)
}

export function cashBreakdownLabel(pieces) {
    return pieces.map(piece => `${piece.count} × S/${Number.isInteger(piece.denomination) ? piece.denomination : piece.denomination.toFixed(2)}`).join(' + ')
}
