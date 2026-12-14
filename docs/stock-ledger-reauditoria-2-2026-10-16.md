# Segunda re-auditoría del ledger de stock — 2026-10-16

Rama `fix/stock-ledger` (sin commit). 7 auditores en paralelo, solo lectura: CPE/NC/ND · NV/pedidos/ecommerce ·
compras/importaciones/producción · guías/traslados · reporte y comando · concurrencia/eventos · calidad de tests.
Los hallazgos clave se verificaron leyendo el código. Complementa `stock-ledger-reauditoria-2026-10-16.md`.

**Origen:** 🆕 lo introduce esta rama · 🔁 ya pasaba en `main` (el ledger no lo causa; a veces lo deja más visible).

## 0. Correcciones a la re-auditoría anterior

- **Retirado** el pendiente «Editar un traslado escribe stock directo»: `TransferController.php:111-192` está comentado
  y no hay ruta de edición. Solo existen `store` y `destroy`, que pasan por el ledger.
- La doble reversión tras anular + editar **sigue abierta para documentos antiguos** (filas NULL): la línea no tiene
  filas propias, `hasLegacyStockMovements` da true y el camino anterior vuelve a sumar.
- El test `test_rejected_cpe_edited_does_not_restore_lines_twice` pone el estado en `01` a mano; la edición real
  (`invoiceupdate.vue:2040`) reenvía `09`.

## 1. Severidad alta

| # | Caso | Dónde | Origen |
|---|---|---|---|
| A1 | **`lockForUpdate` sin transacción no bloquea**: `updateStock` guarda un valor absoluto; fuera de transacción una venta simultánea se pierde y además queda kardex sin stock si falla entre ambos (`recordStockMovement` inserta el kardex antes). Caminos sin transacción tenant: anular guía (GET), `statusTicket` (cron), API `updatestatus`/resumen/baja, validación masiva, `checkServer`, `updateStateType` de pedido, importaciones (Laravel Excel abre la transacción en la conexión `system`), molino. | `InventoryTrait.php:393-460` | 🔁 |
| A2 | **Comunicación de baja rechazada anula igual**: la rama de baja pasa los documentos a 11 sin mirar el código de SUNAT (el resumen sí lo mira) y el espejo devuelve stock con la venta vigente. | `Facturalo.php:1678` | 🔁 |
| A3 | **Editar un CPE emitido desde NV borra `sale_note_id`**: `DocumentUpdateInput` lo arma en null y el formulario no lo envía; al recrear las líneas el CPE pasa a descontar. Doble descuento (NV + CPE). | `DocumentUpdateInput.php:80`, `Facturalo::update` | 🔁 |
| A4 | **CPE desde varias guías / asociar guía a CPE**: el CPE se genera con `dispatches_relateds` sin `dispatch_id` y descuenta; las guías ya descontaron. Luego `reference_document_id` se pone por update sin eventos y la guía deja de «afectar» (no libera lotes al anularse). | `ModalGenerateCPE.vue:157`, `DocumentController.php:1140`, `DispatchController.php:809`, `InventoryTrait::documentAffectsStock` | 🔁 |
| A5 | **Eliminar una compra anulada antes del ledger borra kardex con saldo ≠ 0**: con estado 11 salta la reversión y borra el kardex. Datos reales: `tenancy_ferrimund` compras 492 (saldo −1000) y 499 (−302). | `PurchaseController.php:1163-1168` | 🆕 (rama fix) |
| A6 | **Pedido 09 → vigente desde el desplegable**: GET `state-type/{state}/{id}` sin validación; pasar a 09 devuelve stock y volver a 01 no descuenta. Botón en pantalla. Igual al editar un pedido 09/11 (`mergeArray` pone 01). | `OrderNoteController.php:943`, `order_notes/index.vue:166` | 🔁 |
| A7 | **Guía 04 rechazada, editada y anulada**: el traslado reutiliza el mismo `InventoryTransfer` y la segunda anulación revierte todas sus filas (20 en vez de 10). | `KSP:752`, `VSP:281-296` | 🔁 |
| A8 | **Packs en guías**: la guía descuenta/traslada el pack, no sus componentes; el CPE desde esa guía es informativo, así que los componentes nunca bajan. | `KSP:680-697` | 🔁 |
| A9 | **API `POST /api/sale-note`**: con `force_create_if_not_exist` pone en la línea el id del **producto** y `firstOrNew` puede tomar la línea de otra NV (sin `created`: no descuenta). La edición por API no mueve stock y reactiva NV anuladas. | `Api/SaleNoteController.php:140, 291, 320` | 🔁 |
| A10 | **Mozo «Por consumo» (fusionados)**: el producto principal descuenta 1 en vez de su cantidad (se salta en `processMergedProducts*`). | `KSP:964-1010`, Mozo `DocumentDialog.vue` | 🔁 |
| A11 | **Insumos de restaurant en compras**: anular, eliminar o editar no revierte `supplies.stock`; editar borra el registro sin restar. | `PurchaseController.php:494, 706` | 🔁 |
| A12 | **Reversión parcial silenciosa**: si un listener `updated` falla a mitad (sin transacción), el estado queda cambiado, unos grupos revertidos y otros no, y la guarda impide reintentar. En resumen/baja por API el resumen queda 05 antes de anular las boletas. | `VSP:34-60`, `Facturalo.php:321, 1645-1678` | 🔁 |

## 2. Severidad media

| # | Caso | Dónde | Origen |
|---|---|---|---|
| M1 | Editar una compra anulada (por URL) vuelve a sumar; luego eliminarla deja el +q sin kardex. | `PurchaseController.php:301, 634` | 🔁 |
| M2 | Editar un pedido: el reemplazo de línea no detecta cambio de **presentación**; lotes se desvían (alta resta `IdLoteSelected×factor`, borrado suma sin factor). | `OrderNoteController::orderNoteItemStockChanged` | 🆕 |
| M3 | CPE antiguo con `'[]'` editado: el setter lo guarda NULL y el camino anterior usa `documentAffectsStock` actual → devuelve lo que nunca descontó. | `InventoryTrait::processIndividualDocumentItem` | 🆕 (setter de la rama) |
| M4 | Doble reversión tras anular + editar en **documentos antiguos** (ver §0). | `reverseStockMovements` + caminos anteriores | 🔁 |
| M5 | CPE rechazado (09) editado por URL/API: vuelve a descontar y sigue en 09; anularlo después no devuelve. | `DocumentController::update:1184`, `VSP:39` | 🔁 |
| M6 | NC con devolución + baja del CPE: doble devolución (nada impide la baja con NC). | `VoidedController::validateVoided` | 🔁 |
| M7 | Almacén del usuario en vez del documento: guías (`KSP:693`), packs en CPE/NC (`KSP:116`); falla sin usuario (API/cola). | KSP | 🔁 |
| M8 | CPE desde guía que no descuenta pero referencia NV/pedido: descuentan la NV y el CPE. | `documentAffectsStock` | 🔁 |
| M9 | Ecommerce: puede descontar la reserva tras emitir la NV/CPE y al anular no la libera; flags leídos sin lock. | `OrderController.php:172-212`, `OrderDocumentFromStatusService.php:99` | 🔁 |
| M10 | Sync VendeYa: error tras commit + reintento duplica la NV (API no idempotente). | `modules/Sync/Services/BatchProcessor.php:271-310` | 🔁 |
| M11 | Duplicar una NV que vino de pedido: copia `order_note_id` y la nueva NV no descuenta. | `SaleNoteController::duplicate:2050` | 🔁 |
| M12 | Concurrencia en anulaciones (cron + usuario, doble clic, validación masiva): la lectura del kardex no bloquea, puede revertir dos veces. Falta bloquear el documento y releer estado. Deadlocks posibles por orden de bloqueo distinto entre CPE y NV/compras. | `reverseStockMovements:473` | 🔁 |
| M13 | Transacciones largas con llamadas a SUNAT dentro (consulta de bajas, validación masiva): bloquean `item_warehouse` hasta el timeout. | `ConsultVoidedDocumentsCommand`, `ValidateDocumentController::regularize` | 🔁 |
| M14 | Molino usa el id del establecimiento como almacén y no tiene transacción. | `MillController.php:125` | 🔁 |
| M15 | `GET inventory/initialize` crea «stock inicial» desde `items.stock` (desactualizado). | `InventoryTrait.php:590` | 🔁 |
| M16 | Compra de un pack suma al pack, no a los componentes. | `KSP:69` | 🔁 |
| M17 | Fusionados/modificadores: se leen de `data_json` viejo al editar; mismo producto en dos líneas empareja la primera (doble descuento de componentes); NC web sin `data_json` no los devuelve. | `KSP:899-1075` | 🔁 |

## 3. Reporte Kardex vs comando (filas antiguas)

Filas nuevas (`affects_stock` 1/0): las tres fuentes coinciden. Filas NULL:

| Caso | Reporte | Comando / `legacyAffectsStock` | Real |
|---|---|---|---|
| Anticipo sin NV | 0 | 1 | 1 — dato real: item 3 de `tenancy_nice` (reporte = comando + 1) |
| Anticipo con NV/pedido | **−q** (signo invertido) | 0 | 0 |
| CPE con NV + guía que no descuenta (venta / anulación) | 0 / 0 | 1 / 1 | 1 / 0 |
| CPE desde guía anulado antes del ledger | 1 | 0 | 1 |
| CPE desde guía; se anula la guía y el CPE sigue | **−q** | 0 | 0 |
| Flag `discount_stock` cambiado después | histórico | flag actual | histórico |

Otros: «Todos» en pantalla ≠ PDF/Excel (`ReportKardexController.php:481-488`); el **kardex valorizado**
(`InventoryValuedKardex.php:244-403`) tiene reglas propias, ignora `affects_stock` y duplica líneas con los espejos.

## 4. Calidad de los tests

- Pasan también en `main` (no prueban el arreglo): `cpe_from_sale_note_is_informative`, `void_document_mirrors…`,
  `void_cpe_from_sale_note…`, `editing_cpe_lines…`, `void_boleta_with_set…`, `annul_sale_note_with_set…`,
  `legacy_cpe_voided_before_dispatch…`, partes de `order_note_edit…`.
- Más fuertes: `set_line_delete…even_if_set_changed`, `credit_note_*`, `annul_sale_note_twice`, `rejected_cpe_edited…`.
- `assertLedgerInSync` es casi tautológico para filas nuevas (kardex y stock se escriben juntos): solo los números
  explícitos detectan errores.
- Fixtures: un solo almacén, sin presentación, sin lotes, sin `data_json`, sin `stock_control`; flujos simulados a
  mano (edición de CPE/NV, reflection en pedido) en vez de `Facturalo::update` / `OrderNoteController::update`.
- `StockKardexConsistencyTest` compara contra la suma cruda del kardex (incluye informativas) y
  `test_regularize_command_is_idempotent` usa `assertGreaterThanOrEqual(1)`, que siempre pasa con datos reales.
- Faltan: almacén distinto, presentación, edición real, secuencias de estado reales (01→05→13→11, reactivación),
  lotes, fusionados, pedido→CPE, `stock_control=1`, documento mixto antiguo+nuevo, paridad reporte/comando en antiguos.

## 5. Orden recomendado de corrección

1. **Transacción en `recordStockMovement`** (A1, parte de A12): envolver kardex + stock en
   `DB::connection('tenant')->transaction()` (anidada = savepoint). Barato y cierra «kardex sin stock» y la pérdida
   por concurrencia en caminos sin transacción.
2. **Regresiones de la rama**: `regularize_stock` con `stockBalanceQuery` (pendiente 1 anterior), A5 (no borrar
   kardex con saldo ≠ 0), M2 (presentación en pedido), M3 (camino anterior con `legacyAffectsStock`).
3. **Estado y reactivación** (A2, A6, M5, pendiente 3 anterior): re-aplicar el espejo al volver a vigente; baja
   rechazada no anula; validar estados en endpoints GET.
4. **Reglas de origen** (A3, A4, M8): conservar `sale_note_id` al editar; considerar `dispatches_relateds` y guías
   asociadas en `documentAffectsStock`.
5. **Bloqueo del documento al revertir** (M12): `lockForUpdate` del dueño + releer estado.
6. Reporte/comando en filas antiguas (§3) y kardex valorizado.
7. Resto (packs en guía/compra, API NV, Mozo fusionados, insumos, ecommerce, Sync, molino, initialize).
8. Tests: fixtures con segundo almacén, presentación y lotes; llamar a los flujos reales.
