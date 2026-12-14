# DocumentFormLayout

Persistencia del layout (datos generales personalizables) del formulario de generación de
comprobantes (`resources/js/views/tenant/documents/invoice_generate.vue`).

Análogo a `modules/ItemFormLayout`, pero para documentos.

## Modelo

Tabla `document_form_layouts` (tenant DB). Una fila por `variant`:

| Columna             | Tipo            | Notas                                                 |
| ------------------- | --------------- | ----------------------------------------------------- |
| `id`                | bigint PK       |                                                       |
| `variant`           | string(32)      | UNIQUE. Valor soportado hoy: `invoice`.               |
| `pinned_fields`     | json            | `[{ field_key, width (1..12), order }, ...]`          |
| `updated_by_user_id`| bigint nullable | Auditoría informativa.                                 |
| `created_at` / `updated_at` | timestamps |                                                       |

La configuración es **única por tenant** (no por usuario). Afecta a todos los usuarios.

## Endpoints (web, auth + locked.tenant)

- `GET /document-form-layout/{variant}` → `{ success, data: { variant, pinned_fields } }`.
  Devuelve `pinned_fields: []` si no hay fila guardada.
- `PUT /document-form-layout/{variant}` con `{ pinned_fields: [{ field_key, width, order }] }` → upsert.

`field_key` proviene del catálogo de frontend
(`resources/js/views/tenant/documents/_document_form_fields_catalog.js`); el backend no lo valida
contra una lista cerrada para permitir extender el catálogo sin migración.

## Cómo añadir un nuevo campo pineable

1. Agregar entrada en `resources/js/views/tenant/documents/_document_form_fields_catalog.js`.
2. Soportar su slot por `field_key` en `invoice_generate.vue` (dentro de `<document-form-pinned-bar>`).
3. Si el campo tiene una ubicación original (p. ej. en Información Adicional), marcarla con
   `v-show="!isLayoutPinned('<field_key>')"` para evitar duplicación.

No requiere migración — `pinned_fields` es JSON libre.

---

# Configuración del detalle (DocumentItemSetting)

Opciones del detalle (lista de productos) del mismo formulario: hoy, qué columnas se ven. Se
edita desde el botón de engranaje junto al título (`partials/item_settings.vue`).

## Modelo

Tabla `document_item_settings` (tenant DB). Una fila por `variant`, **única por tenant** (afecta a
todos los usuarios):

| Columna             | Tipo            | Notas                                                   |
| ------------------- | --------------- | ------------------------------------------------------- |
| `id`                | bigint PK       |                                                         |
| `variant`           | string(32)      | UNIQUE. Valor soportado hoy: `invoice`.                 |
| `settings`          | json            | `{ columns: { unit_type: true, ... }, totals: { allowance_charge: true } }` |
| `updated_by_user_id`| bigint nullable | Auditoría informativa.                                   |
| `created_at` / `updated_at` | timestamps |                                                         |

Descripción y Total no se guardan: siempre son visibles.

`settings.totals` guarda la visibilidad de filas del bloque de totales que no dependen de una
opción de `configurations`. Hoy: `allowance_charge` (fila **Otros cargos**, visible por defecto).
Al ocultarla, `applyItemTotalsVisibility()` limpia el cargo que se hubiera ingresado a mano.

El modal también tiene una sección **Totales** que no se guarda aquí: son las opciones de
`configurations` (las mismas de la pantalla de Configuración, afectan a todos los módulos) de las
que dependen filas del bloque de totales, guardadas con
`POST /configurations/document-totals-options` (lista cerrada, solo guarda lo que llega):

| Campo                         | Fila del bloque de totales          |
| ----------------------------- | ----------------------------------- |
| `restaurant_tip_factor` (0–13) | Recargo por consumo (solo rubro Restaurante) |
| `enable_global_discount`      | Descuento                           |
| `enabled_guarantee_fund`      | Fondo de garantía                   |
| `active_allowance_charge` + `percentage_allowance_charge` (0.01–99) | Otros cargos |

`applyTotalsOptions()` en `invoice_generate.vue` los aplica en caliente y, al apagar, limpia lo
que quedaría cargado sin campo visible. Solo van aquí opciones que afectan a ese bloque.

## Endpoints (web, auth + locked.tenant)

- `GET /document-item-settings/{variant}` → `{ success, data: { variant, settings } }`.
  Devuelve `settings: []` si no hay fila; el frontend completa con los valores por defecto.
- `PUT /document-item-settings/{variant}` con `{ settings: { columns: {...} } }` → upsert. Solo
  reemplaza las secciones enviadas; las demás se conservan.

## Cómo añadir una opción nueva

1. Valor por defecto y limpieza en `resources/js/views/tenant/documents/_document_item_settings.js`
   (`getDefaultItemSettings`, `normalizeItemSettings`, `toItemSettingsPayload`).
2. Su control en `partials/item_settings.vue` y su uso en `invoice_generate.vue` (`item_settings`).
3. Regla en `UpdateDocumentItemSettingRequest` y su rama en `DocumentItemSettingController::normalize()`;
   lo que no esté ahí no se guarda.

No requiere migración — `settings` es JSON.
