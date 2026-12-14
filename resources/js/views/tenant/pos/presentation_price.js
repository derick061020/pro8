/**
 * Precio de venta de una presentación, sea el precio ya formateado ({price})
 * o la presentación cruda ({prices: [...], price_default, price1..3}).
 * Devuelve null si no hay un precio válido.
 */
export function resolvePresentationPrice(presentation) {
    if (!presentation) return null;

    const valid = value => {
        const amount = parseFloat(value);
        return !isNaN(amount) && amount > 0 ? amount : null;
    };

    let amount = valid(presentation.price);
    if (amount !== null) return amount;

    const prices = Array.isArray(presentation.prices) ? presentation.prices : [];
    const default_position = parseInt(presentation.price_default);
    const position = p => parseInt(p.position ?? (p.price_label || {}).position);
    const by_default = prices.find(p => position(p) === default_position && valid(p.price) !== null);
    if (by_default) return valid(by_default.price);

    const first = prices.find(p => p.is_active !== false && valid(p.price) !== null)
        || prices.find(p => valid(p.price) !== null);
    if (first) return valid(first.price);

    amount = valid(presentation[`price${presentation.price_default}`]);
    if (amount !== null) return amount;

    return valid(presentation.price1) ?? valid(presentation.price2) ?? valid(presentation.price3);
}
