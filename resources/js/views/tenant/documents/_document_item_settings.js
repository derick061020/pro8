export const ITEM_COLUMNS = Object.freeze([
    { key: 'description', title: 'Descripción',     visible: true,  locked: true },
    { key: 'unit_type',   title: 'Unidad',          visible: true },
    { key: 'quantity',    title: 'Cantidad',        visible: true },
    { key: 'unit_value',  title: 'Valor Unitario',  visible: false },
    { key: 'unit_price',  title: 'Precio Unitario', visible: true },
    { key: 'total_value', title: 'Subtotal',        visible: false },
    { key: 'discount',    title: 'Descuento',       visible: true },
    { key: 'charge',      title: 'Cargo',           visible: false },
    { key: 'total',       title: 'Total',           visible: true,  locked: true },
]);

export const ITEM_TOTALS_ROWS = Object.freeze([
    { key: 'allowance_charge', title: 'Mostrar Otros cargos', visible: true },
]);

function getDefaultItemColumns() {
    return ITEM_COLUMNS.reduce((visibility, column) => {
        visibility[column.key] = column.visible;
        return visibility;
    }, {});
}

function normalizeItemColumns(visibility) {
    const source = visibility && typeof visibility === 'object' ? visibility : {};
    return ITEM_COLUMNS.reduce((result, column) => {
        result[column.key] = column.locked
            ? true
            : typeof source[column.key] === 'boolean'
                ? source[column.key]
                : column.visible;
        return result;
    }, {});
}

function getDefaultItemTotals() {
    return ITEM_TOTALS_ROWS.reduce((visibility, row) => {
        visibility[row.key] = row.visible;
        return visibility;
    }, {});
}

function normalizeItemTotals(visibility) {
    const source = visibility && typeof visibility === 'object' ? visibility : {};
    return ITEM_TOTALS_ROWS.reduce((result, row) => {
        result[row.key] = typeof source[row.key] === 'boolean' ? source[row.key] : row.visible;
        return result;
    }, {});
}

export function getDefaultItemSettings() {
    return {
        columns: getDefaultItemColumns(),
        totals: getDefaultItemTotals(),
    };
}

export function normalizeItemSettings(settings) {
    const source = settings && typeof settings === 'object' ? settings : {};
    return {
        columns: normalizeItemColumns(source.columns),
        totals: normalizeItemTotals(source.totals),
    };
}

export function toItemSettingsPayload(settings) {
    const normalized = normalizeItemSettings(settings);
    const columns = {};
    ITEM_COLUMNS.filter(column => !column.locked).forEach(column => {
        columns[column.key] = normalized.columns[column.key];
    });
    const totals = {};
    ITEM_TOTALS_ROWS.forEach(row => {
        totals[row.key] = normalized.totals[row.key];
    });
    return { columns, totals };
}
