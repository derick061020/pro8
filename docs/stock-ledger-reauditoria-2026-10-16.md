# Re-auditoría del ledger de stock — 2026-10-16

Rama `fix/stock-ledger` en `/Volumes/KINGSTON/Sites/pro9-stock-ledger` (sin commit). Contrastada contra
`pro9-audit-kardex/docs/auditoria/kardex-vs-item-warehouse-stock.md`, con tres revisiones independientes
(auditoría vs código, bugs del diff, escritores de stock fuera del ledger) y verificación en BD.

## 1. ¿Se aplicaron los cambios?

| Verificación | Resultado |
|---|---|
| Archivos del diff en disco | 25 archivos, sin errores de sintaxis |
| Migración en `tenancy_nice` | Registrada en `migrations`; `affects_stock` tinyint(1) NULL, `line_id` bigint NULL, índice `inventory_kardex_line_index`, `temporary_kardex_records.balance` decimal(20,6) |
| Otros tenants locales | **Sin migrar** (solo se migró website 1) |
| Tests `tests/Feature/Inventory` | **37 en verde** (201 aserciones), corridos varias veces |
| Residuos de tests en BD | Ninguno: las 206 filas de kardex del tenant tienen `affects_stock` NULL (todas anteriores) |
| Respaldo | `stock-ledger.patch` en el scratchpad de la sesión, actualizado |

## 2. Corregido en esta re-auditoría

**Doble reversión tras anular + editar** (`InventoryTrait::reverseStockMovements`). El espejo de la anulación
se guardaba con `line_id` NULL; si después se editaba el documento (CPE rechazado que se corrige y reenvía,
NV anulada editada), borrar las líneas devolvía el stock otra vez. Ahora el espejo se agrupa y guarda por línea.
Test: `test_rejected_cpe_edited_does_not_restore_lines_twice`.

## 3. Estado frente a la auditoría original

✅ corregido + test · 🟡 corregido sin test · ❌ no corregido · ⏸ fuera de alcance (decisión)

| Caso | Estado | Test |
|---|---|---|
| Pedidos ecommerce sin kardex (A1) | ✅ | `test_ecommerce_order_reserve_release_and_sale_discount_once` |
| Ajuste a stock real (A2) | ✅ web / 🟡 app móvil | `test_real_stock_adjustment_uses_db_stock_and_is_idempotent` |
| Editar NV desde pedido (A3) | ✅ | `test_editing_sale_note_from_order_note_does_not_inflate_stock` |
| Anular compra (A4, R1) | ✅ | `test_purchase_void_mirrors_entry_and_is_idempotent` |
| Eliminar compra (A5) | ✅ stock / ❌ costo promedio | `test_purchase_delete_reverts_stock_and_leaves_no_orphan_kardex` |
| Eliminar boleta (A6) | ✅ | `test_delete_boleta_reverses_and_removes_its_kardex` |
| Anular NC / pedido sin guard (A7) | ✅ | `test_void_credit_note_reverses_its_entry_once`, `test_voided_order_note_is_not_restored_twice` |
| Eliminar traslado (A8) | ✅ | `test_transfer_reversal_keeps_history_and_is_idempotent` |
| Editar guía (A9) | 🟡 motivo ≠ 04 / ❌ motivo 04 | `test_dispatch_line_delete_returns_stock` |
| Anular NV desde pedido (B1) | ✅ | `test_annul_sale_note_from_order_note_keeps_stock` |
| Guía ↔ CPE (B3, C11, C9) | ✅ filas nuevas | `test_dispatch_and_cpe_from_dispatch_restore_once`, `test_legacy_cpe_voided_before_dispatch_is_not_restored_twice` |
| `sale_notes_relateds = '[]'` (C1) | ✅ | `test_empty_sale_notes_relateds_no_longer_skips_stock`, `test_legacy_cpe_from_sale_note_with_empty_relateds_stays_informative` |
| NC: signo y sin mercadería (C3) | ✅ | `test_credit_note_line_delete_reverses_the_entry`, `test_credit_note_without_goods_never_moves_stock`, `test_legacy_credit_note_line_delete_subtracts` |
| Anular NV dos veces (C5) | ✅ | `test_annul_sale_note_twice_restores_once` |
| Editar ítems de pedido (C6) | ✅ (detección; no llama a `update()`) | `test_order_note_edit_detects_lines_that_change_stock` |
| Packs en CPE / NV (D, H3) | ✅ | `test_set_line_delete_reverses_components_even_if_set_changed`, `test_void_boleta_with_set_restores_components`, `test_annul_sale_note_with_set_restores_components` |
| Comando `stock:regularize-kardex` | ✅ filas nuevas | `test_regularize_command_finds_no_differences_after_flows` |
| Fusionados y modificadores (C2) | 🟡 | — |
| Packs en NC y pedido (C12, C13) | 🟡 | — |
| Anticipos (B2), doc. eliminado en reporte (B9), PDF por almacén (B6), balance 20,6 (B5) | 🟡 | — |
| Nota de débito descuenta (C17), reactivar 09/11 (C4, R2, R3), `items.stock`, demo (B4), restaurant, importaciones (I3) | ⏸ | — |

## 4. Hallazgos pendientes (ordenados por riesgo para el stock real)

1. ❌ **`GET inventory/regularize_stock`** — `modules/Inventory/Http/Controllers/InventoryController.php:949`.
   Pone `stock = SUM(todo el kardex)`, incluidas las filas informativas (CPE desde NV/pedido/guía).
   Una llamada descuenta dos veces. *Con el ledger es peor que antes.* Arreglo: usar `stockBalanceQuery()` o retirarla.
2. ~~**Editar un traslado**~~ — *retirado en la 2.ª re-auditoría: ese código está comentado y no tiene ruta.* — `modules/Inventory/Http/Controllers/TransferController.php:145-180`.
   Escribe stock directo, edita filas de kardex históricas y pisa `detail='reversed'`: el traslado se puede revertir dos veces.
3. ❌ **Salir de 09/11 a vigente** (validación masiva SUNAT, PSE `updateState('01')`, `reStore`).
   El stock queda devuelto con el documento aceptado. Arreglo natural con el ledger: al volver a vigente, re-aplicar
   el espejo (registrar de nuevo lo que la anulación revirtió).
4. ❌ **Guía de anulación depende del flag actual `discount_stock`** — `InventoryVoidedServiceProvider.php:252`,
   `InventoryKardexServiceProvider.php:371`. Si el admin apaga el flag del motivo, la guía ya creada no devuelve al anularse.
   Arreglo: con filas del ledger, revertir por espejo sin mirar el flag.
5. ❌ **Guía motivo 04**: editarla vuelve a trasladar (`KSP:373` sale sin revertir y `KSP:689` crea otro traslado);
   con `reference_*` descuenta dos veces en el origen (C10).
6. ❌ **Filas antiguas: reporte ≠ comando** — reglas distintas entre `InventoryKardex::getKardexReportCollection`
   y `RegularizeStockKardexCommand::affectsStockSql()` para anticipos, CPE con NV + guía que no descuenta, CPE desde guía
   anulado antes del ledger y guía eliminada. Tras regularizar, el reporte puede seguir sin cuadrar en datos antiguos.
7. ❌ **CPE con NV y guía que no descuenta** (N6) — `InventoryTrait::documentAffectsStock`: descuenta dos veces.
   Es la misma regla que `main` (no es regresión).
8. ❌ **Anular un pedido ya convertido en NV/CPE** (C7): devuelve +q con la venta vigente.
9. ❌ **Liquidación de compra rechazada** (H2): no hay listener, el stock queda sumado.
10. ❌ **Guías sin factor de presentación** (C14) — `KSP:697`.
11. ❌ **Escrituras directas fuera del ledger**: `app/Imports/StockImport.php:102` (pisa el stock tras el `Inventory`),
    `modules/Restaurant/Http/Controllers/OrderController.php:105` (sin ruta), `InventoryChangeServiceProvider.php:39`
    (set: `stock = 0`), `DocumentController::destroyDocument` (no valida que sea 03 en el backend),
    `OptionController::deleteDocuments` (borra kardex sin revertir).
12. ❌ **Doble liberación de lotes** entre CPE desde guía y guía (`VSP:49` + `VSP:269`).
13. 🟡 **Carrera en anulaciones** (doble clic en GET `anulate` de NV o compra): falta `lockForUpdate` del documento
    y re-verificar el estado dentro de la transacción.
14. ❌ Solo reporte: PDF por lotes sin saldo inicial (B7), filtro por fecha de creación (B8), tabla temporal con
    `truncate` (B10), traslados con "Todos" (N7), comando ignora pares sin `item_warehouse`.
15. ❌ Otros: costo promedio al eliminar compra (A5), `OrderDocumentFromStatusService:99` sin transacción,
    `items.stock` de `KardexServiceProvider`/`AnulationServiceProvider` (activos), código muerto
    (`SaleNoteController::voidedSaleNoteItem`, `DocumentItem::FixKardex`, `createInventoryKardex*`).

## 5. Datos reales de `tenancy_nice`

`stock:regularize-kardex --tenant=1 --dry-run`: **21 productos con diferencia**, en todos stock < kardex
(p. ej. item 3: stock 851, kardex 947). El desglose muestra que las filas del kardex suman menos ventas de las que
bajó el stock: hubo movimientos de stock **sin kardex** o kardex borrado (candidatos: hallazgos 1, 2 y 11, borrado de
demo). No es un error de la regla legacy. No se ejecutó la regularización (solo `--dry-run`).
