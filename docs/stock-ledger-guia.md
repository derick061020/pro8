# Guía del código: ledger de stock (rama `fix/stock-ledger`)

Worktree: `/Volumes/KINGSTON/Sites/pro9-stock-ledger` · base `main` 0625c86a2 + `fix/stock-kardex-consistency` integrada · **sin commit**.

Ver todos los cambios: `git -C /Volumes/KINGSTON/Sites/pro9-stock-ledger diff HEAD` (24 archivos, +1759 / −486).

## La idea en una línea

Antes cada listener creaba la fila de kardex **siempre** y movía el stock **a veces**, y el reporte volvía a adivinar
cuáles filas contaban. Ahora cada fila guarda si movió stock (`affects_stock`) y de qué línea salió (`line_id`), y
revertir es crear las mismas filas con signo contrario. Resultado:

```
item_warehouse.stock = SUM(inventory_kardex.quantity WHERE affects_stock = 1)   (por producto y almacén)
```

## Orden de lectura recomendado

### 1. Esquema — `database/migrations/tenant/2026_10_15_100000_tenant_add_affects_stock_to_inventory_kardex.php`
- `inventory_kardex.affects_stock` (boolean, NULL = fila anterior al ledger) y `line_id` + índice.
- `temporary_kardex_records.balance` pasa de `decimal(8,2)` a `decimal(20,6)` (el saldo del reporte redondeaba y daba error 500 desde 1 000 000).
- Modelos: `fillable` en `modules/Inventory/Models/InventoryKardex.php` y `app/Models/Tenant/InventoryKardex.php`.

### 2. El núcleo — `modules/Inventory/Traits/InventoryTrait.php`
| Línea | Función | Qué hace |
|---|---|---|
| 436 | `recordStockMovement()` | **Único punto** que escribe kardex + stock. Crea la fila con `affects_stock`/`line_id` y solo suma al stock si `affects_stock`. `validate_stock=false` en reversiones (no las bloquea `stock_control`). |
| 466 | `reverseStockMovements()` | **Espejo**: lee las filas del documento (o de una línea), las agrupa por producto/almacén/affects y crea las inversas. No recalcula almacén, presentación, sets, fusionados ni modificadores. Si ya está en 0 no hace nada → anular dos veces es inofensivo. Devuelve `false` si la línea no tiene filas del ledger (documento antiguo) para usar el camino anterior. |
| 501 | `documentAffectsStock()` | Regla de siempre del CPE: no mueve stock si viene de NV, pedido, NV relacionadas o guía que descontó. |
| 515 | `dispatchAffectsStock()` | Regla de la guía: no mueve stock si referencia CPE/NV/pedido. |
| 525 | `legacyAffectsStock()` | Para filas viejas (`affects_stock` NULL): deduce con la regla con que se crearon (lee `sale_notes_relateds` en crudo, porque antes `'[]'` contaba como "viene de NV"). |
| 549 | `recordSaleNoteMovement()` | Movimiento de NV (no mueve stock si viene de pedido) y enlaza `sale_note_items.inventory_kardex_id`. |
| 939 | `updateStockPurchase()` | Ahora con `lockForUpdate` (antes una venta simultánea se perdía). |

### 3. Altas — `modules/Inventory/Providers/InventoryKardexServiceProvider.php`
Todas las parejas `createInventoryKardex()` + `if (...) updateStock()` pasan a una llamada `recordStockMovement()` con la regla y la línea:

| Línea | Flujo |
|---|---|
| 69 / 85 | Compra / liquidación de compra |
| 105 / 119 | CPE: producto normal / componentes del set |
| 948 / 1065 | CPE: productos fusionados / modificadores — **ahora ligados a la línea**, así se revierten al editar o anular |
| 238 / 250 / 997 / 1113 | NV: normal / set / fusionados / modificadores |
| 422 / 438 | Pedido: normal / set |
| 615 | Devolución |
| 696 | Guía (motivo ≠ 04) |

`modules/Inventory/Providers/InventoryChangeServiceProvider.php:52-74`: ajustes, ingresos, salidas y traslados (`Inventory::created`) también por `recordStockMovement()`.

### 4. Borrado de líneas (editar documentos) — mismo archivo
Cada listener intenta primero el espejo de **su línea**; si la línea es anterior al ledger usa el código de antes.

| Línea | Listener | Qué corrige |
|---|---|---|
| 864 | `DocumentItem::deleted` | Editar CPE revierte fusionados/modificadores; en una NC ya no invierte el signo |
| 300 | `SaleNoteItem::deleted` | Editar NV revierte fusionados/modificadores; sets en el mismo almacén que al crear |
| 507 | `OrderNoteItem::deleted` | Revierte componentes del set (antes sumaba al pack) |
| 544 / 569 | `PurchaseItem` / `PurchaseSettlementItem::deleted` | Espejo exacto del ingreso |
| 368 | `DispatchItem::deleted` | Mismo almacén en que descontó la guía |
| 349 | `Document::deleting` (boleta) | Espejo de todo y luego borra su kardex; ya no deja kardex sin revertir si el estado no era 01 |

### 5. Anulaciones — `modules/Inventory/Providers/InventoryVoidedServiceProvider.php`
| Línea | Flujo | Cambio |
|---|---|---|
| 39 + 46 | Anular/rechazar CPE (01/03/08) | Espejo del documento. **Solo devuelve lo que ese CPE descontó**: si vino de guía/NV/pedido no devuelve (lo hace el origen al anularse). Cubre sets, fusionados, modificadores y almacén. |
| 128 + 134 | Anular NC (07) | Espejo (ahora incluye sets) |
| 218 + 222 | Anular pedido | Guard de transición (09→11 no suma otra vez) + espejo (sets y almacén correctos) |
| 244 + 266 | Anular guía | Guard 09→11 + espejo en el almacén donde descontó |
| 286 / 295 | Guía motivo 04 | Reversa del traslado por el ledger |
| 308 | `dispatchRelatedDocumentAlreadyRestoredStock()` | Solo salta la reversa de la guía si el CPE se anuló **antes** del ledger (cuando el CPE sí devolvía el stock de la guía) |

### 6. Controladores
| Archivo:línea | Flujo | Cambio |
|---|---|---|
| `app/Http/Controllers/Tenant/SaleNoteController.php:1731` | Anular NV | Guard: la ruta GET ya no suma stock en cada llamada |
| `app/Http/Controllers/Tenant/SaleNoteController.php:1747` | Anular NV | Espejo: **NV desde pedido ya no devuelve stock**; mismo almacén/presentación/sets |
| `app/Http/Controllers/Tenant/PurchaseController.php:924` | Anular compra | Espejo del ingreso (incluye ediciones previas) |
| `modules/Order/Http/Controllers/OrderNoteController.php:796-799` | Editar pedido | Borrado uno a uno (el masivo no disparaba eventos) |
| `modules/Order/Http/Controllers/OrderNoteController.php:817, 849` | Editar pedido | Si cambia producto/cantidad/almacén, reemplaza la línea (revierte y vuelve a registrar) |
| `modules/Inventory/Services/StockMovementService.php:32, 41, 54` | Servicio de la rama fix | `move`/`movePurchase` por el ledger y nuevo `reverse()` |

### 7. Reporte — `modules/Inventory/Models/InventoryKardex.php`
| Línea | Cambio |
|---|---|
| 248 | Guarda el saldo antes de la fila |
| 250-259 | Documento eliminado: muestra la fila en vez de romper el reporte |
| 469-490 | Si la fila tiene `affects_stock`, el saldo suma `quantity` solo si es 1 (las de 0 se marcan "Ya descontado"). Filas viejas: reglas de antes. Corrige anticipos y la regla guía↔CPE evaluada al consultar. |

`modules/Inventory/Http/Controllers/ReportKardexController.php:480`: el PDF/Excel usa el almacén elegido (antes el del establecimiento).

### 8. Datos y comando
- `app/Models/Tenant/Document.php:1640`: `sale_notes_relateds` vacío se guarda como NULL (con `'[]'` la venta no descontaba stock).
- `app/Console/Commands/RegularizeStockKardexCommand.php:114` `affectsStockSql()` y `:134` `stockBalanceQuery()`: `stock:regularize-kardex --dry-run` compara el stock contra el saldo **que movió stock** (incluye filas viejas con su regla). Antes comparaba contra todo el kardex y descuadraba tenants con CPE desde NV. La fila de regularización se crea con `affects_stock = 1` (`:101`).

### 9. Tests — `tests/Feature/Inventory/StockLedgerTest.php`
Cada test verifica que stock = saldo del ledger = saldo del Reporte Kardex.

| Línea | Test | Problema que cubre |
|---|---|---|
| 90 | `test_rows_store_affects_stock_and_line` | Las filas guardan marca y línea |
| 104 | `test_cpe_from_sale_note_is_informative_and_report_matches_stock` | CPE desde NV |
| 117 | `test_empty_sale_notes_relateds_no_longer_skips_stock` | `'[]'` |
| 127 | `test_void_document_mirrors_and_is_idempotent` | Anular / 09→11 |
| 142 | `test_void_cpe_from_sale_note_does_not_restore_stock` | Anular CPE desde NV |
| 154 | `test_editing_cpe_lines_reverses_exactly_what_each_line_moved` | Editar CPE |
| 170 | `test_annul_sale_note_from_order_note_keeps_stock` | Anular NV desde pedido |
| 184 | `test_annul_sale_note_twice_restores_once` | Doble anulación de NV |
| 199 | `test_order_note_void_and_line_delete_mirror_creation` | Pedido: borrar línea y anular |
| 217 | `test_delete_boleta_reverses_and_removes_its_kardex` | Eliminar boleta |
| 229 | `test_regularize_command_finds_no_differences_after_flows` | Comando de regularización |

Casos agregados el 2026-10-16:

| Test | Problema que cubre |
|---|---|
| `test_credit_note_line_delete_reverses_the_entry` | Borrar línea de NC sumaba otra vez en vez de restar |
| `test_credit_note_without_goods_never_moves_stock` | NC sin mercadería (04): borrar su línea sumaba stock |
| `test_void_credit_note_reverses_its_entry_once` | Anular NC una sola vez |
| `test_legacy_boleta_void_restores_once` / `..._line_delete_uses_previous_logic` | Documentos anteriores al ledger |
| `test_legacy_credit_note_line_delete_subtracts` | NC antigua: signo correcto en el camino anterior |
| `test_legacy_cpe_from_sale_note_with_empty_relateds_stays_informative` | CPE antiguo con `'[]'` no devuelve lo que no descontó |
| `test_set_line_delete_reverses_components_even_if_set_changed` | Pack cambiado en catálogo después de vender |
| `test_void_boleta_with_set_restores_components` / `test_annul_sale_note_with_set_restores_components` | Anular CPE / NV con pack |
| `test_dispatch_and_cpe_from_dispatch_restore_once` | Guía ↔ CPE y 09→11 en guía |
| `test_legacy_cpe_voided_before_dispatch_is_not_restored_twice` | CPE antiguo anulado antes que la guía |
| `test_dispatch_line_delete_returns_stock` | Borrar línea de guía |
| `test_order_note_edit_detects_lines_that_change_stock` | Editar pedido: cambio de producto/cantidad |

Corrección hallada al probar: `reverseStockMovements()` solo usa el camino anterior si el documento tiene filas
antiguas (`hasLegacyStockMovements`); una línea nueva sin filas (NC sin mercadería) no mueve nada.
`DocumentItem::deleted` (camino anterior) ya respeta NC sin mercadería y el signo de la NC.

Además siguen los 11 tests de la rama fix en `StockKardexConsistencyTest.php`. Total: **36 tests en verde**.

## Lo que viene de la rama `fix/stock-kardex-consistency` (ya integrada)
Pedidos ecommerce con kardex (`EcommerceOrderStockService`), ajuste "stock real" por diferencia contra BD
(`InventoryController`, app móvil), eliminar compra y traslado con reversa, editar guía con eventos (`Facturalo.php`).

## Decisiones tomadas (a validar)
- Guía ↔ CPE: revierte solo quien descontó (anular el CPE que vino de una guía no devuelve stock; lo hace la guía).
- Anticipos y notas de débito: siguen moviendo stock como hoy.
- El almacén al crear no cambia; las reversiones usan el mismo de la creación.
- Filas antiguas: sin backfill; se interpretan con la regla con que se crearon.

## Pendiente
- Aplicar la migración en el tenant local y correr la suite (`tests/Feature/Inventory`).
- `items.stock` (providers antiguos), borrar documentos de prueba, reactivar documentos anulados/rechazados,
  insumos de restaurant, importaciones sin transacción.

## Correcciones tras la prueba en navegador (2026-10-16)

| Problema | Corrección | Test |
|---|---|---|
| Guía rechazada por SUNAT (09) no devolvía stock: el estado se guardaba con `Dispatch::query()->update()` y no disparaba `Dispatch::updated` | `modules/ApiPeruDev/Http/Controllers/ServiceDispatchController.php` (statusTicket): se guarda por el modelo (`findOrFail()->forceFill()->save()`); `sunat_error_response` y `soap_shipping_response` se pasan sin codificar (cast/mutador) | `test_dispatch_rejected_by_sunat_saved_through_model_restores_stock` |
| Pedido 09/11 → vigente (desplegable de estado o edición) quedaba vigente con el stock devuelto | `InventoryTrait::reapplyStockMovements()` vuelve a registrar el alta de cada grupo revertido (solo líneas que siguen existiendo); `InventoryVoidedServiceProvider::voided_order_note` lo llama al salir de 09/11 | `test_order_note_back_to_active_discounts_again`, `test_voided_order_note_edited_back_to_active_only_reapplies_existing_lines` |

Total: **40 tests en verde**. Pendiente: lo mismo para CPE (09/11 → 05 por validación masiva/PSE) y pedidos anteriores al ledger (filas sin `line_id` no se re-aplican).
