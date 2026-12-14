// Nombre del "Precio principal" configurado en Gestionar Etiquetas de Precios
// (configurations.price1_label). Vacío o el valor genérico por defecto
// ("Precio 1", que chocaría con la lista 1) cae a "Precio principal".
export const DEFAULT_MAIN_PRICE_LABEL = 'Precio principal';

export function mainPriceLabel(config) {
    const label = config && typeof config.price1_label === 'string' ? config.price1_label.trim() : '';
    if (!label || label === 'Precio 1') return DEFAULT_MAIN_PRICE_LABEL;
    return label;
}
