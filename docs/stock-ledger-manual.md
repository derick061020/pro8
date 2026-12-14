# Manual de la rama `fix/stock-ledger`

**Ledger de stock: kardex e `item_warehouse.stock` siempre sincronizados**

| Dato | Valor |
|---|---|
| Rama | `fix/stock-ledger` (en `origin`) |
| Base | `main` en `0625c86a2` |
| Commits | `7ac892688` merge de `fix/stock-kardex-consistency` · `2996cf1f6` ledger de stock |
| Alcance | 28 archivos, +2629 / −492 |
| Tests | `tests/Feature/Inventory` — 40 tests, 223 aserciones, en verde |

Ver los cambios: `git diff 0625c86a2 fix/stock-ledger` (o `git show 2996cf1f6`).

---

## Índice

1. [Qué problema resuelve](#1-qué-problema-resuelve)
2. [Conceptos del ledger](#2-conceptos-del-ledger)
3. [Cómo desplegar](#3-cómo-desplegar)
4. [Archivos cambiados (28)](#4-archivos-cambiados)
   - 4.1 [Base de datos](#41-base-de-datos)
   - 4.2 [Núcleo: InventoryTrait y servicios](#42-núcleo-inventorytrait-y-servicios)
   - 4.3 [Listeners (providers)](#43-listeners-providers)
   - 4.4 [Controladores](#44-controladores)
   - 4.5 [Modelos](#45-modelos)
   - 4.6 [Ecommerce](#46-ecommerce)
   - 4.7 [Reporte Kardex y comando](#47-reporte-kardex-y-comando)
   - 4.8 [Facturalo y guías](#48-facturalo-y-guías)
   - 4.9 [Tests](#49-tests)
   - 4.10 [Documentación](#410-documentación)
5. [Flujos: qué pasa con el stock en cada operación](#5-flujos-qué-pasa-con-el-stock-en-cada-operación)
6. [Cómo verificar](#6-cómo-verificar)
7. [Pendientes conocidos](#7-pendientes-conocidos)

---

## 1. Qué problema resuelve

Antes, cada listener de inventario creaba la fila de kardex **siempre** y movía el stock **a veces**
(según reglas: si venía de NV, de pedido, de guía…). El kardex no guardaba **si** la fila movió stock
ni **de qué línea** del documento salió. Consecuencias:

- **Al revertir** (anular, editar, borrar líneas) se **recalculaba** con los datos de ese momento:
  set actual del catálogo, almacén del usuario que edita, reglas evaluadas sobre el documento actual.
  Si algo había cambiado, se devolvía distinto de lo descontado.
- **El Reporte Kardex** volvía a deducir con reglas qué filas contaban; a veces deducía distinto y el
  saldo no coincidía con `item_warehouse.stock`.
- Muchos flujos escribían `item_warehouse.stock` sin kardex o borraban kardex sin revertir stock.

## 2. Conceptos del ledger

Cada fila de `inventory_kardex` guarda dos columnas nuevas:

| Columna | Significado |
|---|---|
| `affects_stock` | `1` = esta fila movió `item_warehouse.stock` · `0` = informativa (el stock lo movió el documento de origen) · `NULL` = fila anterior a esta rama |
| `line_id` | id de la **línea** del documento (`document_items`, `sale_note_items`, `order_note_items`, `purchase_items`, `dispatch_items`, `purchase_settlement_items`, `devolution_items`) |

**Invariante** (por producto y almacén):

```
item_warehouse.stock = SUM(inventory_kardex.quantity WHERE affects_stock = 1) = saldo del Reporte Kardex
```

**Tres operaciones** (en `InventoryTrait`):

| Operación | Qué hace |
|---|---|
| `recordStockMovement` | Único punto que escribe kardex + stock a la vez |
| `reverseStockMovements` | **Espejo**: crea las mismas filas con signo contrario (por documento o por línea). Idempotente: si ya suma 0, no hace nada |
| `reapplyStockMovements` | Inverso del espejo: un documento 09/11 que vuelve a vigente registra otra vez su alta |

**Ejemplo** — boleta de 8 productos: 8 filas, mismo documento, 8 `line_id` distintos. Un pack en una
línea genera varias filas (una por componente) con el **mismo** `line_id`. Quitar una línea al editar
revierte solo las filas de ese `line_id`.

**Filas antiguas** (`affects_stock` NULL): no se modifican (sin backfill). Se interpretan con la regla
con que se crearon (`legacyAffectsStock`) y, si una línea no tiene filas del ledger, se usa el camino
anterior solo si el documento tiene filas antiguas.

## 3. Cómo desplegar

1. Desplegar el código de la rama.
2. Migrar los tenants:
   ```bash
   php artisan tenancy:migrate --path=database/migrations/tenant/2026_10_15_100000_tenant_add_affects_stock_to_inventory_kardex.php --force
   ```
3. Limpiar caches y OPcache (`php artisan view:clear`, reinicio de PHP-FPM).
4. (Opcional) Ver diferencias históricas sin escribir:
   ```bash
   php artisan stock:regularize-kardex --tenant=<id> --dry-run
   ```
   Solo regularizar (sin `--dry-run`) tras revisar: crea filas de ajuste por la diferencia.

> No requiere compilar frontend: no hay cambios en `resources/js`.

---

## 4. Archivos cambiados

Leyenda de origen: **[fix]** viene de la rama `fix/stock-kardex-consistency` (commit merge) ·
**[ledger]** commit `2996cf1f6` · **[ambos]** tocado por las dos.

### 4.1 Base de datos

#### `database/migrations/tenant/2026_10_15_100000_tenant_add_affects_stock_to_inventory_kardex.php` — nuevo [ledger]
- `inventory_kardex.affects_stock` (boolean, nullable) y `inventory_kardex.line_id` (bigint, nullable).
- Índice `inventory_kardex_line_index` sobre (`inventory_kardexable_type`, `inventory_kardexable_id`, `line_id`).
- `temporary_kardex_records.balance` pasa de `decimal(8,2)` a `decimal(20,6)`: el saldo del reporte
  redondeaba y daba error desde 1 000 000.
- Idempotente (`hasColumn`) y con `down()`.

### 4.2 Núcleo: InventoryTrait y servicios

#### `modules/Inventory/Traits/InventoryTrait.php` — [ledger] +198 / −20
| Línea | Método | Qué hace |
|---|---|---|
| 393 | `updateStock` | Relee `item_warehouse` con `lockForUpdate` antes de sumar (venta simultánea) |
| 436 | `recordStockMovement($model, $item_id, $qty, $warehouse_id, $affects, $line_id, $validate)` | Crea la fila con `affects_stock`/`line_id`; solo suma al stock si `affects`. En reversiones `validate=false` (no la bloquea `stock_control`) |
| 466 | `reverseStockMovements($model, $line_id = null)` | Agrupa por producto·almacén·affects·**línea** y crea las inversas con su `line_id`. Devuelve `false` solo si la línea no tiene filas y el documento es anterior al ledger |
| 510 | `reapplyStockMovements($model, $line_ids)` | Para 09/11 → vigente: por cada grupo que suma 0, vuelve a registrar las filas iniciales (el alta). Solo líneas que siguen existiendo |
| 547 | `hasLegacyStockMovements` | ¿El documento tiene filas con `affects_stock` NULL? |
| 556 | `documentAffectsStock` | Regla del CPE: no mueve stock si viene de NV, pedido, NV relacionadas o guía que descontó |
| 570 | `dispatchAffectsStock` | Regla de la guía: no mueve stock si referencia CPE/NV/pedido |
| 580 | `legacyAffectsStock` | Regla para filas antiguas (lee `sale_notes_relateds` en crudo: antes `'[]'` contaba como "viene de NV") |
| 604 | `recordSaleNoteMovement` | Movimiento de NV (informativo si viene de pedido) y enlaza `sale_note_items.inventory_kardex_id` |
| 828 | `voidedDocumentItemSet($detail, $factor)` | Camino anterior de packs; ahora recibe el signo (NC resta) |
| 993 | `updateStockPurchase` | Igual que `updateStock` pero sin validar `stock_control`, con `lockForUpdate` |
| 1013 | `processIndividualDocumentItem` | Camino anterior de CPE; ahora escribe por `recordStockMovement` |

#### `modules/Inventory/Services/StockMovementService.php` — nuevo [ambos]
Servicio para controladores fuera de los listeners:
| Método | Uso |
|---|---|
| `move` / `movePurchase` | Movimiento por el ledger (con / sin validar stock) |
| `reverse($model)` | Espejo del documento (anular compra) |
| `resolveWarehouseId` | Almacén pedido o el del establecimiento |
| `createManualMovement` | Crea un `Inventory` (ingreso/salida) → kardex + stock por `Inventory::created` |
| `deleteKardexOf($model)` | Borra el kardex de un modelo ya revertido (eliminar compra) |
| `currentStock` | Stock actual de BD |
| `adjustToRealStock` | Ajuste a "stock real": calcula la diferencia contra la BD y la registra como movimiento (idempotente) |

### 4.3 Listeners (providers)

#### `modules/Inventory/Providers/InventoryKardexServiceProvider.php` — [ambos] +92 / −191
**Altas** — todas las parejas `createInventoryKardex` + `if (...) updateStock` pasan a una llamada `recordStockMovement` con la regla y la línea:
| Línea | Listener | Nota |
|---|---|---|
| 61 | `PurchaseItem::created` | Compra |
| 77 | `PurchaseSettlementItem::created` | Liquidación de compra |
| 95 | `DocumentItem::created` | CPE: producto y componentes del pack; NC sin mercadería no mueve |
| 229 | `SaleNoteItem::created` | NV (informativa si viene de pedido) |
| 401 | `OrderNoteItem::created` | Pedido y componentes del pack |
| 609 | `DevolutionItem::created` | Devolución |
| 682 | `DispatchItem::created` | Guía (motivo 04 → traslado) |
| 899 / 1013 | `processMergedProducts` / `processModifiersApplied` | Fusionados y modificadores de CPE, **ligados a la línea** |
| 964 / 1083 | `…SaleNote` | Ídem para NV |

**Borrado de líneas** — primero el espejo de la línea; si es anterior al ledger, el código de antes:
| Línea | Listener | Qué corrige |
|---|---|---|
| 300 | `SaleNoteItem::deleted` | Editar NV revierte fusionados/modificadores; packs en el almacén original |
| 349 | `Document::deleting` | Eliminar boleta: espejo y luego borra su kardex |
| 368 | `DispatchItem::deleted` | Mismo almacén en que descontó la guía |
| 507 | `OrderNoteItem::deleted` | Revierte componentes del pack (antes sumaba al pack) |
| 544 / 569 | `PurchaseItem` / `PurchaseSettlementItem::deleted` | Espejo exacto del ingreso |
| 864 | `DocumentItem::deleted` | Editar CPE; en NC resta (antes sumaba) y NC sin mercadería no mueve |

#### `modules/Inventory/Providers/InventoryVoidedServiceProvider.php` — [ambos] +47 / −78
| Línea | Listener | Cambio |
|---|---|---|
| 34 | `Document::updated` (01/03/08 → 09/11) | Espejo del CPE: solo devuelve lo que ese CPE descontó; guard 09→11 |
| 117 | `voidedCreditNote` | Espejo de la NC (incluye packs) |
| 214 | `OrderNote::updated` | 01 → 09/11: espejo · **09/11 → vigente: `reapplyStockMovements`** (desplegable de estado y edición) |
| 244 | `Dispatch::updated` | Guard 09→11 y espejo en el almacén donde descontó |
| 292 | `reverseInventoryTransferFromDispatch` | Guía motivo 04: reversa del traslado por el ledger |
| 319 | `dispatchRelatedDocumentAlreadyRestoredStock` | Solo salta si el CPE se anuló antes del ledger |

#### `modules/Inventory/Providers/InventoryChangeServiceProvider.php` — [ledger] +6 / −12
`Inventory::created` (ingresos, salidas, traslados, stock inicial, ajustes) escribe por `recordStockMovement`.

### 4.4 Controladores

#### `app/Http/Controllers/Tenant/SaleNoteController.php` — [ledger] +11 / −9
- `anulate` (:1735): rechaza la segunda anulación ("La nota de venta ya está anulada.").
- `anulate`: espejo del kardex de la NV (`reverseStockMovements`). NV desde pedido no devuelve stock.
- `voidedSaleNoteItem` queda sin uso.

#### `app/Http/Controllers/Tenant/PurchaseController.php` — [ambos] +22 / −13
- `anular` (:900): guard "La compra ya se encuentra anulada".
- `anular` (:924): `StockMovementService::reverse` — espejo exacto del ingreso (presentación, almacén, ediciones).
- `delete` (:1159-1168): borra las líneas una a una (el CASCADE no disparaba eventos) y luego el kardex ya revertido.

#### `modules/Order/Http/Controllers/OrderNoteController.php` — [ledger] +29 / −3
- `update` (:790): borra las líneas quitadas una a una (el borrado masivo no disparaba `deleted`).
- `orderNoteItemStockChanged` (:849): si cambia producto, cantidad o almacén, la línea se reemplaza (revierte y vuelve a registrar).

#### `modules/Inventory/Http/Controllers/InventoryController.php` — [fix] +11 / −59
- `stock` (:567) y `stockMultiples` (:604): ajuste a stock real con `adjustToRealStock` (diferencia contra BD, sin sobrescribir `item_warehouse`). La respuesta incluye `quantity_sent` y `difference`.

#### `modules/MobileApp/Http/Controllers/Api/InventoryController.php` — [fix] +17 / −31
- Ajuste de stock desde la app (:187): igual que la web; usa la transacción elegida solo si coincide con el sentido de la diferencia.

#### `modules/Inventory/Http/Controllers/TransferController.php` — [fix] +22 / −12
- `destroy` (:206): ya no escribe `item_warehouse` ni borra el kardex; crea un traslado inverso (`reversal_of:<id>`) y marca el original `detail = 'reversed'`. No permite revertir dos veces.

#### `modules/ApiPeruDev/Http/Controllers/ServiceDispatchController.php` — [ledger] +7 / −5
- `statusTicket` (:663): la respuesta de SUNAT se guarda por el modelo (`findOrFail()->forceFill()->save()`) en vez de `Dispatch::query()->update()`. Así una **guía rechazada (09) devuelve el stock**. `sunat_error_response` y `soap_shipping_response` se pasan sin codificar (cast/mutador del modelo).

### 4.5 Modelos

#### `app/Models/Tenant/Document.php` — [ledger] +3 / −1
- `setSaleNotesRelatedsAttribute` (:1640): lista vacía se guarda `NULL`. Con `'[]'` el getter devolvía un objeto vacío (verdadero) y la venta no descontaba.

#### `app/Models/Tenant/InventoryKardex.php` — [ledger] +3 / −1
- `fillable`: `affects_stock`, `line_id`.

#### `modules/Inventory/Models/InventoryKardex.php` — [ledger] +42
- `fillable`: `affects_stock`, `line_id` (:39).
- `getKardexReportCollection` (:247-260): guarda el saldo antes de la fila; un documento eliminado muestra la fila en vez de romper el reporte.
- Bloque final: si la fila tiene `affects_stock`, el saldo suma `quantity` solo si es 1 (las de 0 se muestran como informativas). Filas antiguas: reglas de antes.

### 4.6 Ecommerce

#### `app/Services/Tenant/EcommerceOrderStockService.php` — nuevo [fix]
Stock reservado por pedidos de la tienda virtual (`StatusOrder.action_discount_stock`):
- `discount($order, $lines)`: cada línea crea un `Inventory` de salida marcado `detail = ecommerce_order:<id>` (kardex + stock).
- `release($order, $reason)`: devuelve exactamente lo descontado, al mismo almacén. Si el pedido es anterior (sin `Inventory`), usa sus líneas y el almacén del establecimiento.

#### `app/Http/Controllers/Tenant/OrderController.php` — [fix] +17 / −55
- Cambio de estado (:184): descuento con `EcommerceOrderStockService::discount` en transacción (antes restaba `item_warehouse` a mano).
- Volver a un estado sin descuento (:212) y anular (:335): `release`.

#### `app/Services/Tenant/OrderDocumentFromStatusService.php` — [fix] +8
- (:98) Si el pedido tenía reserva, la libera antes de emitir la NV/CPE (que descuenta por sus eventos): reserva → liberación → venta, sin doble descuento.

### 4.7 Reporte Kardex y comando

#### `modules/Inventory/Http/Controllers/ReportKardexController.php` — [ledger] +4 / −1
- `getData` (:480): PDF/Excel usan el almacén elegido (antes siempre el del establecimiento).

#### `app/Console/Commands/RegularizeStockKardexCommand.php` — nuevo [ambos]
`php artisan stock:regularize-kardex [--tenant=1,2] [--warehouse=] [--dry-run]`
| Línea | Método | Qué hace |
|---|---|---|
| 114 | `affectsStockSql()` | Expresión SQL: `COALESCE(affects_stock, <regla antigua>)` |
| 134 | `stockBalanceQuery()` | Saldo del kardex que movió stock por producto/almacén |
| 159 | `differences()` | Pares `item_warehouse` con stock ≠ saldo |
| — | `handle` | Con `--dry-run` solo informa; sin él crea un `Inventory` de ajuste (kardex `affects_stock=1`) por la diferencia. Idempotente |

### 4.8 Facturalo y guías

#### `app/CoreFacturalo/Facturalo.php` — [fix] +3 / −1
- Edición de guía (:208): borra las líneas una a una (`->get()->each->delete()`) para que `DispatchItem::deleted` revierta; el borrado masivo hacía que la guía descontara dos veces al editarse.

### 4.9 Tests

Ejecutar (PHP 8.2, contra un tenant real, todo en transacción con rollback):
```bash
TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice php vendor/bin/phpunit tests/Feature/Inventory
```

#### `tests/Feature/Inventory/TenantTestCase.php` — nuevo [fix]
Base: activa el tenant, abre transacción, usuario/almacén/caja, helpers `stock()`, `kardexBalance()`, fixtures `makeItem`, `makeBoleta`, `makeSaleNote`, `makeOrderNote`, `makePurchase`, `lineFields`.

#### `tests/Feature/Inventory/StockKardexConsistencyTest.php` — nuevo [fix] (11 tests)
Stock inicial · movimientos manuales · editar NV desde pedido · anular compra (idempotente) · eliminar compra · ajuste a stock real · doble anulación de pedido · ecommerce reserva/liberación/venta · eliminar boleta · revertir traslado · regularización idempotente.

#### `tests/Feature/Inventory/StockLedgerTest.php` — nuevo [ledger] (29 tests)
Helpers: `ledgerBalance`, `reportBalance`, `assertLedgerInSync` (stock = ledger = reporte), `makeBoletaFrom`, `makeCreditNote`, `makeSet`, `makeDispatch`, `makeLegacy`.
| Área | Tests |
|---|---|
| Base | filas guardan affects/line · regularización sin diferencias |
| CPE | CPE desde NV informativo · `'[]'` descuenta · CPE rechazado editado no devuelve dos veces · anular idempotente · anular CPE desde NV · editar líneas · eliminar boleta |
| NC | borrar línea resta · NC sin mercadería · anular NC una vez |
| NV / pedido | anular NV desde pedido · anular NV dos veces · borrar línea y anular pedido · editar pedido detecta cambios · **pedido vuelve a vigente** · **pedido anulado editado solo reaplica líneas vigentes** |
| Packs | catálogo cambiado · anular boleta con pack · anular NV con pack |
| Guías | guía ↔ CPE · CPE antiguo anulado antes que la guía · borrar línea de guía · **guía rechazada por SUNAT devuelve** |
| Antiguos | anular boleta · borrar línea · NC antigua · CPE `'[]'` |

### 4.10 Documentación

| Archivo | Contenido |
|---|---|
| `docs/stock-ledger-guia.md` | Guía de lectura del código: cada cambio con archivo:línea y su test |
| `docs/stock-ledger-reauditoria-2026-10-16.md` | 1.ª re-auditoría: estado frente a la auditoría original |
| `docs/stock-ledger-reauditoria-2-2026-10-16.md` | 2.ª re-auditoría (7 auditores): hallazgos pendientes por severidad, reporte vs comando, calidad de tests |
| `docs/stock-ledger-manual.md` | Este manual |

---

## 5. Flujos: qué pasa con el stock en cada operación

| Operación | Stock | Kardex |
|---|---|---|
| Crear CPE normal | −q | fila `affects=1` por línea |
| CPE desde NV / pedido / guía que descontó | sin cambio | fila `affects=0` |
| Editar CPE | revierte cada línea borrada (espejo) y registra las nuevas | inversas + nuevas |
| Anular / rechazar CPE | devuelve lo que **ese** CPE descontó | espejo |
| NC con devolución | +q · borrar su línea: −q · anular: −q | `affects=1` |
| NC sin mercadería (03, 04, 05, 09, 13) | sin cambio | sin filas |
| Crear NV | −q (sin cambio si viene de pedido) | `affects=1` o `0` |
| Anular NV | devuelve lo que descontó (nada si viene de pedido); 2.ª anulación rechazada | espejo |
| Crear pedido | −q | `affects=1` |
| Anular / rechazar pedido | +q una sola vez | espejo |
| Pedido 09/11 → vigente | −q otra vez | re-aplicación |
| Guía motivo que descuenta | −q en el almacén del usuario | `affects=1` (`0` si referencia CPE/NV/pedido) |
| Guía anulada o rechazada por SUNAT | +q en el almacén donde descontó | espejo |
| Compra | +q | `affects=1` |
| Anular compra | −q exacto; 2.ª anulación rechazada | espejo |
| Eliminar compra | revierte líneas (si no estaba anulada) y borra su kardex | — |
| Ajuste a stock real | diferencia contra BD | `Inventory` de ajuste |
| Eliminar traslado | traslado inverso | historial conservado |

## 6. Cómo verificar

- **Tests**: ver 4.9.
- **Por producto** (tinker / script): comparar `item_warehouse.stock`, `RegularizeStockKardexCommand::stockBalanceQuery()` y el saldo final del Reporte Kardex.
- **Por tenant**: `php artisan stock:regularize-kardex --tenant=<id> --dry-run`.
- **Navegador** (probado el 2026-10-16 en `tenancy_nice`): NV crear/editar/anular ×2, boleta, NC, pedido → NV, anular pedido ×2, compra anular ×2 + eliminar, NV duplicada → boleta: stock = ledger = reporte en todos.

## 7. Pendientes conocidos

Detalle completo en `docs/stock-ledger-reauditoria-2-2026-10-16.md`. Los principales:

| Prioridad | Pendiente |
|---|---|
| Alta | `recordStockMovement` sin transacción propia: en caminos sin transacción (cron, API, importaciones) un fallo puede dejar kardex sin stock o perder una venta concurrente |
| Alta | `GET inventory/regularize_stock` suma todo el kardex (incluye informativas) |
| Alta | Comunicación de baja rechazada por SUNAT anula igual (`Facturalo.php` rama de baja) |
| Alta | Editar un CPE emitido desde NV pierde `sale_note_id` y vuelve a descontar |
| Alta | CPE desde varias guías (`dispatches_relateds`) descuenta otra vez |
| Media | CPE 09/11 → 05 (validación masiva / PSE) no vuelve a descontar (el pedido ya está resuelto) |
| Media | Eliminar compra anulada antes del ledger con saldo ≠ 0 |
| Media | Pedidos anteriores al ledger reactivados no vuelven a descontar (sin `line_id`) |
| Media | Reporte vs comando en filas antiguas (anticipos, CPE con NV + guía, guía eliminada) |
| — | `items.stock` (providers antiguos), insumos de restaurant, importaciones sin transacción, packs en guías y compras |
| UI | El diálogo "Generar comprobante" del pedido envía "Contado" como forma de pago y no muestra el error del servidor |
