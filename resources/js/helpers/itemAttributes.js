// Atributos por línea (catálogo 55 → cac:AdditionalItemProperty).
// Mismos códigos que app/CoreFacturalo/Requests/Inputs/Common/ItemAttributeInput.php:
// la fecha va en StartDate/EndDate y los días en DurationMeasure; si no, SUNAT rechaza con 3065.

export const ATTRIBUTE_START_DATE_CODES = ["3005", "3059", "4002", "4003", "4006", "4048", "4062", "4064", "7005"];
export const ATTRIBUTE_END_DATE_CODES = ["4004", "4063"];
export const ATTRIBUTE_DURATION_CODES = ["4005"];

// Atributos que SUNAT exige en cada línea según el tipo de operación.
// 0202: exportación de servicios de hospedaje a no domiciliados.
export const REQUIRED_ATTRIBUTES_BY_OPERATION = {
    "0202": ["4000", "4001", "4002", "4003", "4004", "4005", "4007", "4008", "4009"],
};

export function requiredAttributeCodes(operation_type_id) {
    return REQUIRED_ATTRIBUTES_BY_OPERATION[String(operation_type_id)] || [];
}

export function attributeInputType(code) {
    code = String(code);
    if (ATTRIBUTE_START_DATE_CODES.includes(code) || ATTRIBUTE_END_DATE_CODES.includes(code)) return "date";
    if (ATTRIBUTE_DURATION_CODES.includes(code)) return "number";
    return "text";
}

// Copia el valor al campo que va al XML según el código.
export function syncAttributeDates(row) {
    const code = String(row.attribute_type_id);
    const value = row.value === "" ? null : row.value;
    row.start_date = ATTRIBUTE_START_DATE_CODES.includes(code) ? value : null;
    row.end_date = ATTRIBUTE_END_DATE_CODES.includes(code) ? value : null;
    row.duration = ATTRIBUTE_DURATION_CODES.includes(code) ? value : null;
    return row;
}

function hasValue(row) {
    const type = attributeInputType(row.attribute_type_id);
    const value = row.value !== null && row.value !== undefined && String(row.value).trim() !== ""
        ? row.value
        : (type === "date" ? (row.start_date || row.end_date) : (type === "number" ? row.duration : null));

    if (value === null || value === undefined || String(value).trim() === "") return false;
    if (type === "number") return Number(value) > 0;
    if (type === "date") return /^\d{4}-\d{2}-\d{2}$/.test(String(value));
    return true;
}

// Códigos obligatorios que faltan (o están vacíos) en los atributos de una línea.
export function missingRequiredAttributes(operation_type_id, attributes) {
    const required = requiredAttributeCodes(operation_type_id);
    if (!required.length) return [];

    const rows = Array.isArray(attributes) ? attributes : [];
    return required.filter(code => {
        const row = rows.find(attribute => String(attribute.attribute_type_id) === code);
        return !row || !hasValue(row);
    });
}

// Revisa todas las líneas del comprobante antes de enviarlo.
export function validateItemsRequiredAttributes(operation_type_id, items) {
    if (!requiredAttributeCodes(operation_type_id).length) return { valid: true, message: null };

    const errors = [];
    (items || []).forEach((row, index) => {
        const missing = missingRequiredAttributes(operation_type_id, row.attributes);
        if (missing.length) {
            const description = (row.item && row.item.description) || `Línea ${index + 1}`;
            errors.push(`${description}: ${missing.join(", ")}`);
        }
    });

    if (!errors.length) return { valid: true, message: null };

    return {
        valid: false,
        message: `El tipo de operación ${operation_type_id} exige atributos en cada producto (edite el producto y complete "Atributos"). Faltan → ${errors.join(" | ")}`,
    };
}
