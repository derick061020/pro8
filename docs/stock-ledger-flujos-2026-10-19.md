# Stock vs Kardex — pruebas de flujos y correcciones (2026-10-19)

**Rama:** `fix/stock-ledger` (sobre `2996cf1f6`) · **Tests:** `tests/Feature/Inventory` 100 en verde (644 aserciones)

Complementa `docs/stock-ledger-manual.md` (el ledger: `affects_stock`, `line_id`, espejo).

---

## Índice

1. [Objetivo y método](#1-objetivo-y-método)
2. [Resumen de lo encontrado](#2-resumen-de-lo-encontrado)
3. [Grupo A — Stock ≠ kardex](#3-grupo-a--stock--kardex)
4. [Grupo B — Stock = kardex, pero distinto a la realidad](#4-grupo-b--stock--kardex-pero-distinto-a-la-realidad)
5. [Grupo C — Pendientes de la re-auditoría (corregidos)](#5-grupo-c--pendientes-de-la-re-auditoría-corregidos)
6. [Archivos cambiados](#6-archivos-cambiados)
7. [Tests](#7-tests)
8. [Decisiones tomadas y limitaciones](#8-decisiones-tomadas-y-limitaciones)
9. [Despliegue](#9-despliegue)

---

## 1. Objetivo y método

Dos objetivos:

1. **Kardex = `item_warehouse.stock`**: el stock de cada producto/almacén es exactamente el saldo del kardex
   (filas con `affects_stock = 1`) y el saldo que muestra el Reporte Kardex.
2. **Realidad = kardex**: el kardex registra lo que de verdad pasó con la mercadería (sin dobles descuentos ni
   devoluciones de más).

Cada test comprueba los dos:

- el **número de negocio** esperado (`assertSame(7.0, $this->stock(...))`), y
- el **invariante** `assertLedgerInSync`: stock = saldo del ledger = saldo del reporte recorriendo filas =
  saldo del reporte por el camino del controlador (`ReportKardexController::getDataRecords` +
  `getFirstBalanceKardex`, con filtro de fechas).

Todo corre contra un tenant real dentro de una transacción con rollback (idempotente).

---

## 2. Resumen de lo encontrado

| Grupo | Qué significa | Casos | Estado |
|---|---|---|---|
| **A** | Stock ≠ kardex (el reporte no cuadra con el stock) | 5 | Corregidos |
| **B** | Stock = kardex, pero el número no es el del almacén físico | 12 | Corregidos |
| **C** | Pendientes de la re-auditoría del 16-oct (ya resueltos) + 1 nuevo | 8 | Corregidos |

---

## 3. Grupo A — Stock ≠ kardex

### A1. Redondeo de decimales

- **Problema:** con cantidades de más de 4 decimales (presentación 0.3333 × 0.5 = 0.16665, balanzas, API), la
  fila del kardex y el stock se redondeaban por separado al guardar en `decimal(12,4)`. MySQL redondea los
  negativos hacia el otro lado → el stock quedaba 8.7655 y el kardex 8.7654; con presentaciones se acumulaba
  (9.5002 vs 9.4999 en tres ventas).
- **Corrección:** `recordStockMovement` redondea la cantidad **una sola vez** a 4 decimales antes de escribir
  ambas columnas; `updateStock` y `updateStockPurchase` redondean el resultado a 4.
- **Dónde:** `modules/Inventory/Traits/InventoryTrait.php:438` (`recordStockMovement`), `:407` (`updateStock`),
  `:1014` (`updateStockPurchase`).
- **Tests:** `test_quantity_with_more_than_four_decimals`, `test_fractional_presentation_keeps_stock_equal_to_kardex`.

### A2. Fila de kardex huérfana cuando falla el stock

- **Problema:** `recordStockMovement` insertaba la fila del kardex y después actualizaba el stock. Si el stock
  lanzaba error (p. ej. `stock_control` sin stock suficiente) en un camino sin transacción (cron, API,
  importaciones), la fila quedaba grabada sin que el stock se moviera.
- **Corrección:** kardex + stock dentro de `DB::connection('tenant')->transaction()` (dentro de otra transacción
  es un savepoint).
- **Dónde:** `InventoryTrait.php:438`.
- **Test:** `test_sale_rejected_by_stock_control_leaves_no_orphan_kardex`.

### A3. Restaurant: descuento de stock sin kardex

- **Problema:** `updateStatusOrders` (pedido pasa a estado 3) restaba `item_warehouse.stock` a mano.
- **Corrección:** cada descuento es una salida de inventario (`StockMovementService::createManualMovement`,
  descripción «Pedido restaurante», `detail = restaurant_order:<id>`) que deja su fila en el kardex. Todo en una
  transacción.
- **Dónde:** `modules/Restaurant/Http/Controllers/OrderController.php:96`.
- **Test:** `test_restaurant_order_status_discount_goes_through_kardex`.
- **Cambio de comportamiento:** ahora respeta `stock_control` (si no hay stock, falla y el pedido no cambia de estado).

### A4. URL «Regularizar stock» (`GET inventory/regularize_stock`) — eliminada

- **Problema:** sobrescribía el stock de **todos** los productos con la suma cruda del kardex, incluidas las
  filas informativas (CPE desde NV/pedido/guía) → dejaba el stock por debajo del kardex. Sin confirmación, sin
  dejar rastro, y por GET.
- **Corrección:** se eliminó la ruta y el método (no había vista ni botón en el frontend). Para cuadrar stock con
  kardex existe `php artisan stock:regularize-kardex --tenant=<id> --dry-run`, que deja un ajuste en el kardex.
- **Dónde:** `modules/Inventory/Routes/web.php`, `modules/Inventory/Http/Controllers/InventoryController.php`,
  `tests/Feature/Routing/fixtures/routes-snapshot.txt`.

### A5. «Eliminar documentos de prueba» borraba kardex sin revertir stock

- **Problema:** `OptionController::deleteDocuments` borraba el kardex de los documentos demo y dejaba el stock
  que esos documentos habían movido. Los pedidos ni siquiera se trataban.
- **Corrección:** antes de borrar, espejo del ledger (`StockMovementService::reverse`) y luego borrado del
  kardex; se incluyen los pedidos (sin sumar al contador de documentos). Se suelta la FK
  `sale_note_items.inventory_kardex_id` antes de borrar.
- **Dónde:** `app/Http/Controllers/Tenant/OptionController.php:128`, `:257` (`deleteInventoryKardex`).
- **Test:** `test_delete_demo_documents_reverses_stock_before_removing_kardex`.

---

## 4. Grupo B — Stock = kardex, pero distinto a la realidad

En estos casos el movimiento equivocado se grababa en ambos lados: el Reporte Kardex cuadraba con el stock,
pero no con el almacén físico.

| # | Caso | Antes | Corrección | Dónde | Test(s) |
|---|---|---|---|---|---|
| B1 | **Nota de débito (08)** | Descontaba mercadería | La ND nunca mueve stock (crear, borrar línea, anular) | `InventoryKardexServiceProvider.php:98` | `test_debit_note_does_not_move_stock`, `test_debit_note_line_delete_and_void_do_not_move_stock` |
| B2 | **CPE rechazado (09/11) que queda vigente** (CDR, validación masiva, baja rechazada) | No volvía a descontar | `reapplyStockMovements` de las líneas que siguen existiendo; si se editó estando rechazado, las líneas nuevas ya descontaron | `InventoryVoidedServiceProvider.php:49` | `test_rejected_cpe_later_accepted_discounts_again`, `test_rejected_cpe_edited_while_rejected_then_accepted_discounts_once`, `test_voided_cpe_rejected_by_sunat_goes_back_to_accepted` |
| B3 | **NC rechazada que queda vigente** | No volvía a sumar | Re-aplica la NC (si el CPE afectado no está anulado) | `InventoryVoidedServiceProvider.php:151` | `test_rejected_credit_note_later_accepted_returns_again` |
| B4 | **NC con devolución + baja del CPE** | Devolvía dos veces | La baja del CPE revierte también sus NC con devolución vigentes (`activeCreditNotesWithStock`); si la baja se revierte, se re-aplican | `InventoryVoidedServiceProvider.php:71`, `:186` | `test_credit_note_and_void_of_same_cpe_restore_once`, `test_voided_cpe_reactivated_counts_its_credit_note_again`, `test_credit_note_voided_after_its_cpe_does_not_move_again` |
| B5 | **Guía asociada después a un CPE** (CPE desde varias guías / «asignar comprobante») | Descontaban guía y CPE | Listener `Dispatch::updated` de `reference_document_id`: si el CPE descontó, se revierte la salida de la guía. Los controladores guardan por el modelo (antes `update()` masivo sin eventos) | `InventoryVoidedServiceProvider.php:374`; `DocumentController.php:1154`; `DispatchController.php:817` | `test_dispatch_associated_to_existing_cpe_does_not_discount_twice`, `test_dispatch_associated_to_cpe_generated_from_it_keeps_discount` |
| B6 | **Guía de un pack** | Descontaba el pack | Descuenta los componentes | `InventoryKardexServiceProvider.php:725` | `test_dispatch_with_set_discounts_components`, `test_dispatch_with_set_void_and_cpe_from_it` |
| B7 | **Pack vendido desde otro almacén** | Componentes del almacén del usuario | CPE, NV y pedido usan el almacén de la línea | `InventoryKardexServiceProvider.php:120` (CPE), `:252` (NV), `:452` (pedido) | `test_set_sold_from_other_warehouse_discounts_components_there`, `test_set_in_order_note_and_sale_note_from_other_warehouse` |
| B8 | **Guía 04 rechazada, editada y anulada** | Revertía el traslado dos veces | Cada traslado (`Inventory`) se revierte con su espejo, idempotente | `InventoryVoidedServiceProvider.php:410` | `test_dispatch_04_rejected_edited_and_voided_restores_once` |
| B9 | **Editar pedido cambiando solo la presentación** | No se detectaba el cambio | `orderNoteItemStockChanged` compara también el factor (`presentationFactor`) | `modules/Order/Http/Controllers/OrderNoteController.php:856`, `:862` | `test_order_note_edit_detects_presentation_change` |
| B10 | **Liquidación de compra rechazada/anulada** | No revertía el ingreso | Listener `PurchaseSettlement::updated`: 09/11 → espejo; vigente otra vez → re-aplica | `InventoryVoidedServiceProvider.php:352` | `test_purchase_settlement_rejected_or_voided_reverses_entry`, `test_purchase_settlement_rejected_then_accepted_enters_again` |
| B11 | **Borrar línea de liquidación** | Error (`verifyHasSaleLots` sin relación `lots`) | `lots ?? []` | `InventoryTrait.php:890`, `:965` | `test_purchase_settlement_line_delete_reverses_entry` |
| B12 | **CPE antiguo (antes del ledger) rechazado y editado** | Devolvía dos veces | Si el documento está 09/11, borrar su línea no devuelve (la anulación ya revirtió todo) | `InventoryKardexServiceProvider.php:923` | `test_legacy_rejected_cpe_edited_does_not_restore_twice` |

---

## 5. Grupo C — Pendientes de la re-auditoría (corregidos)

Venían como pendientes en `docs/stock-ledger-reauditoria-2-2026-10-16.md`. **Todos están corregidos** y con test.

| # | Caso | Antes | Corrección | Dónde | Test(s) |
|---|---|---|---|---|---|
| C1 | **Comunicación de baja rechazada** | Los CPE pasaban a 11 con cualquier respuesta y devolvían stock de ventas vigentes | `updateStateDocumentsByVoidedStatus`: 0 → 11; 99 → 05; otro (en proceso) → siguen en 13 | `app/CoreFacturalo/Facturalo.php:1678`, `:1691` | `test_voided_communication_rejected_keeps_the_sale`, `test_voided_communication_accepted_or_pending` |
| C2 | **Editar un CPE emitido desde NV** | `DocumentUpdateInput` dejaba `sale_note_id` en null → las líneas recreadas volvían a descontar | `keepDocumentOrigin`: si la edición no envía la NV de origen, se conserva | `Facturalo.php:1995`, `:2042` | `test_editing_cpe_from_sale_note_keeps_origin_and_does_not_discount_again`, `test_keep_document_origin_respects_sent_values` |
| C3 | **Duplicar NV que vino de un pedido** | La copia heredaba `order_note_id` y no descontaba | La copia queda sin pedido | `app/Http/Controllers/Tenant/SaleNoteController.php:2067` | `test_duplicate_sale_note_from_order_note_discounts_stock` |
| C4 | **API `POST /api/sale-note`** | `firstOrNew(['id' => $row['id']])`: con `force_create_if_not_exist` el id era del producto y podía tomar la línea de otra NV; editar no movía stock ni quitaba líneas; reactivaba NV anuladas | `syncItems`: borra las líneas una a una (revierte) y las crea de nuevo (descuenta), ignora `id` de la fila; no se edita una NV anulada | `app/Http/Controllers/Tenant/Api/SaleNoteController.php:113`, `:146`, `:194` | `test_api_sale_note_line_id_never_takes_a_line_of_another_sale_note`, `test_api_sale_note_edit_moves_stock_of_changed_and_removed_lines`, `test_api_sale_note_cannot_edit_a_voided_sale_note` |
| C5 | **Mozo «Por consumo»** (productos fusionados) | La línea va con el id del primer producto y cantidad 1; ese producto también va en `productosFusionados` con su cantidad real, pero se saltaba → descontaba 1 | `mergedQuantityNotCoveredByLine`: descuenta lo que la línea no cubrió (CPE y NV) | `InventoryKardexServiceProvider.php:948`, `:1002`, `:1054` | `test_por_consumo_cpe_discounts_full_quantity_of_main_product`, `test_por_consumo_sale_note_discounts_full_quantity_of_main_product` |
| C6 | **Insumos del restaurante en compras** (`supplies.stock`) | Anular, eliminar o editar la compra no restaba lo sumado | `revertSupplies` al anular, eliminar (una vez si ya estaba anulada; borra `purchase_supplies`) y editar | `app/Http/Controllers/Tenant/PurchaseController.php:504`, `:726`, `:949`, `:1193` | `test_voiding_and_deleting_purchase_reverts_supplies_once`, `test_deleting_purchase_reverts_supplies` |
| C7 | **Guía 04 con pack** | Trasladaba el pack | Traslada los componentes (`createInventoryTransferFromDispatchItem` acepta producto y cantidad) | `InventoryKardexServiceProvider.php:709`, `:777` | `test_dispatch_04_with_set_transfers_components` |
| C8 | **Nuevo: editar una guía 04 vigente** | Borrar sus líneas no revertía el traslado → cada edición trasladaba otra vez | Al borrar una línea se revierte el traslado (espejo idempotente por `Inventory`); las líneas recreadas trasladan de nuevo | `InventoryKardexServiceProvider.php:375` | `test_editing_dispatch_04_does_not_transfer_twice` |

---

## 6. Archivos cambiados

| Archivo | Cambios |
|---|---|
| `modules/Inventory/Traits/InventoryTrait.php` | A1, A2, B11 |
| `modules/Inventory/Providers/InventoryKardexServiceProvider.php` | B1, B6, B7, B12, C5, C7, C8 |
| `modules/Inventory/Providers/InventoryVoidedServiceProvider.php` | B2, B3, B4, B5, B8, B10 |
| `modules/Inventory/Http/Controllers/InventoryController.php` | A4 (método eliminado) |
| `modules/Inventory/Routes/web.php` | A4 (ruta eliminada) |
| `modules/Restaurant/Http/Controllers/OrderController.php` | A3 |
| `modules/Order/Http/Controllers/OrderNoteController.php` | B9 |
| `app/CoreFacturalo/Facturalo.php` | C1, C2 |
| `app/Http/Controllers/Tenant/Api/SaleNoteController.php` | C4 |
| `app/Http/Controllers/Tenant/SaleNoteController.php` | C3 |
| `app/Http/Controllers/Tenant/PurchaseController.php` | C6 |
| `app/Http/Controllers/Tenant/OptionController.php` | A5 |
| `app/Http/Controllers/Tenant/DocumentController.php` | B5 |
| `app/Http/Controllers/Tenant/DispatchController.php` | B5 |
| `tests/Feature/Routing/fixtures/routes-snapshot.txt` | A4 |
| `tests/Feature/Inventory/StockLedgerTest.php` | Helpers movidos al trait `LedgerHelpers` |
| `tests/Feature/Inventory/LedgerHelpers.php` (nuevo) | Helpers compartidos |
| `tests/Feature/Inventory/StockFlowsTest.php` (nuevo) | 46 tests de flujos |
| `tests/Feature/Inventory/StockAuditFixesTest.php` (nuevo) | 14 tests de los pendientes |

No hay cambios en `resources/js` ni migraciones.

---

## 7. Tests

```bash
TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice /opt/homebrew/opt/php@8.2/bin/php vendor/bin/phpunit tests/Feature/Inventory
```

| Archivo | Tests | Contenido |
|---|---|---|
| `StockKardexConsistencyTest.php` | 11 | Rama fix original (sin cambios) |
| `StockLedgerTest.php` | 29 | Ledger original (sin cambios de lógica) |
| `StockFlowsTest.php` | 46 | Varios almacenes, presentaciones, decimales, stock_control, estados de CPE/NC/ND, NV/pedido, guías, compras, liquidación, devolución, movimientos manuales, importación de stock, restaurant, reporte con fechas, documentos antiguos |
| `StockAuditFixesTest.php` | 14 | Grupo C |
| **Total** | **100** | **644 aserciones, en verde** |

### `LedgerHelpers` (trait)

| Helper | Uso |
|---|---|
| `ledgerBalance` / `reportBalance` / `reportControllerBalance` | Saldo del ledger, del reporte por filas y del reporte por el controlador (con fecha inicial) |
| `assertLedgerInSync($item, $msg, $warehouse)` | Invariante en un almacén |
| `secondWarehouse()` | Segundo establecimiento con su almacén |
| `addStock()` | Ingreso manual en un almacén |
| `presentationLine()` | Línea con presentación real (`item_unit_types`; `SanitizesItemPresentation` descarta las inventadas) |
| `makeBoletaFrom` / `makeCreditNote` / `makeDebitNote` / `makeSet` / `makeDispatch` / `makeLegacy` / `kardexOf` | Fixtures |

### Verificación de los tests

- Los 14 tests del grupo C se corrieron contra el código original (`HEAD`): **fallan los 14**. Con los cambios pasan.
- Los tests de los grupos A y B se escribieron antes de corregir y fallaban (16 fallos + 1 error).
- `tests/Feature` completo: 195 tests; fallan 2 ajenos a estos cambios (`ExampleTest` espera 200 y recibe 302;
  `RoutesTest` por la redirección `/auth/login` de `modules/Restaurant/Routes/web.php:27` sin `tenant.required`).

---

## 8. Decisiones tomadas y limitaciones

**Decisiones (cambiar si el negocio lo pide):**

- La nota de débito **nunca** mueve stock.
- La baja de un CPE con NC **no se bloquea**: se permite y la mercadería vuelve una sola vez.
- Restaurant: el descuento respeta `stock_control`.
- Guía asociada a un CPE que ya descontó: la salida queda en el CPE (se revierte la de la guía).

**Limitaciones conocidas:**

- **Insumos:** `purchase_supplies` no guarda la cantidad efectiva (después de merma); la reversión usa la merma
  actual del insumo. Si cambió entre la compra y la anulación, la diferencia no es exacta. Solución exacta: columna
  `effective_quantity` + migración de tenants.
- **API de NV:** al editar, las líneas se recrean con ids nuevos (igual que la web).
- **Documentos antiguos** (filas `affects_stock` NULL): la re-aplicación al volver a vigente (B2, B3, B10) solo
  actúa sobre filas con `line_id`; los antiguos no se re-aplican.
- **Guía asociada (B5)** con filas antiguas: el espejo usa la regla actual de la guía (ya con referencia) y puede
  tratarlas como informativas.
- **Editar una guía 04 (C8):** borrar una sola línea revierte el traslado completo (los `Inventory` del traslado no
  guardan su línea); en la edición real se borran y recrean todas, así que el resultado es correcto.

**Sigue abierto (fuera de este trabajo):** `items.stock` de los providers antiguos, fusionados con el mismo
producto en dos líneas (M17), edición de compra anulada por URL (M1), concurrencia en anulaciones (M12),
transacciones largas con llamadas a SUNAT (M13), molino sin transacción (M14), `inventory/initialize` (M15),
compra de un pack (M16), ecommerce (M9), Sync VendeYa (M10). Ver `docs/stock-ledger-reauditoria-2-2026-10-16.md`.

---

## 9. Despliegue

1. Desplegar el código (no requiere compilar frontend ni migraciones nuevas; la migración del ledger
   `2026_10_15_100000_tenant_add_affects_stock_to_inventory_kardex` ya es parte de la rama).
2. Reiniciar PHP-FPM (OPcache) y `php artisan route:cache` si las rutas están en caché (se quitó
   `inventory/regularize_stock`).
3. Revisar diferencias históricas: `php artisan stock:regularize-kardex --tenant=<id> --dry-run`.
