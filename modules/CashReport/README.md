# Módulo CashReport

Reportes de caja en PDF (A4 y ticket) y Excel.

Es un **módulo técnico**: no tiene menú, permisos ni activación propia por tenant. Su visibilidad depende del listado de cajas (`/cash`): admin siempre; vendedor solo si `configurations.available_cash_report_seller` está activo. Debe figurar como `"CashReport": true` en `modules_statuses.json` (la caché de `laravel-modules` obliga a `php artisan module:enable CashReport` la primera vez).

## Cinco reportes, un solo libro

Antes había nueve reportes que respondían la misma pregunta con recortes distintos y cifras que no coincidían, porque cada uno calculaba por su cuenta. Luego hubo uno solo con secciones, y los clientes echaron de menos los cortes que usaban. Ahora son **cinco reportes**, cada uno responde una pregunta distinta y **todos leen del libro de caja** (`cash_movements`, ver `App\Services\Tenant\CashLedger`), así que dos hojas del mismo turno nunca se contradicen.

| Tipo | Nombre | Contenido | Formatos |
|---|---|---|---|
| `cash_close` | Cierre de caja | Arqueo de efectivo (por moneda), fondos por destino, cobros por medio de pago, propinas y ventas al crédito del turno. | A4 · ticket 80/58 · Excel |
| `cash_movements` | Libro de caja | Registro cronológico de cada ingreso y egreso, con medio de pago, destino, moneda y comprobante. | A4 · ticket 80/58 · Excel |
| `cash_operations` | Resumen de operaciones | Totales por tipo de comprobante, concepto y canal; compras y cuentas por pagar; notas de crédito y débito. | A4 · Excel |
| `cash_credit` | Créditos y cobranzas | Comprobantes al crédito del turno con su saldo, y cobranzas de crédito recibidas. | A4 · ticket (solo totales) · Excel |
| `cash_products` | Productos vendidos | Artículos vendidos por producto, categoría y comprobante. No es dinero de caja. | A4 · Excel |

Fuera del catálogo por caja está el **Consolidado del día** (`GET cash-reports/daily?date=&establishment_id=&format=`): una fila por caja abierta en la fecha, con arqueo, fondos fuera de caja y total del turno, más los cobros por medio de pago de toda la empresa (`DailyConsolidatedBuilder`). Sustituye al antiguo "Reporte general" (`cash/report`, que ahora delega en él).

El **Cierre de caja** imprime siempre el arqueo completo (saldo inicial, efectivo por concepto, efectivo teórico, contado y diferencia), el arqueo por moneda cuando hubo dólares (los billetes se cuentan en su moneda; el efectivo teórico en soles no incluye dólares convertidos), las propinas del turno y los fondos por destino (efectivo, bancos, billeteras, pasarelas). Movimientos, Resumen y Créditos llevan arriba la misma **franja de cuadre** (saldo inicial, efectivo teórico, contado, diferencia, fuera de la caja, total del turno) para que ninguna hoja pueda decir otra cosa. Productos no es dinero de caja y lo dice.

### Secciones

Catálogo global en `CashReportRegistry::sections()`. Cada reporte ofrece un subconjunto, con secciones bloqueadas (van siempre) y por defecto:

| Sección | Qué imprime | La ofrece |
|---|---|---|
| `arqueo` | El arqueo completo | Cierre (bloqueada) |
| `methods` | Cómo pagó el cliente (ingresos, egresos, neto por medio) | Cierre, Movimientos |
| `concepts` | Concepto × canal (efectivo, banco, billetera, pasarela, tarjeta) | Movimientos (A4), Resumen |
| `doc_types` | Cobrado por tipo de comprobante × canal, más lo emitido al crédito | Resumen |
| `movements` | Detalle pago por pago; cobranzas de comprobantes anteriores aparte | Movimientos (bloqueada) |
| `voided` | Anulados del turno, memo | Movimientos |
| `credit` | Ventas al crédito: totales, o lista con cobrado aquí / en otras cajas / pendiente | Cierre, Resumen, Créditos (bloqueada) |
| `collections` | Cobranzas de créditos recibidas en el turno | Créditos (bloqueada) |
| `payables` | Compras del turno y cuentas por pagar | Resumen |
| `notes` | Notas de crédito y débito del turno, descriptivo | Resumen |
| `products` · `categories` · `gallons` · `product_lines` | Productos, por categoría, galones, detalle por comprobante | Productos |

Los alias heredados pueden pedir secciones que el reporte no ofrece en el modal (por ejemplo productos dentro del Cierre para `cash_simple`): el builder las imprime igual.

### Opciones

Tipadas en el registro (`checkbox` o `select`, con `papers`/`formats` que las limitan y `default_from` para tomar el valor inicial de una configuración del tenant):

| Reporte | Opción | Parámetro |
|---|---|---|
| Cierre | Solo resumen (ticket) · Todos los medios del catálogo | `summary=1` · `all_methods=1` |
| Movimientos | Solo efectivo · Ingresos y egresos por separado (← `separate_cash_transactions`) · Agrupar por medio / tipo de comprobante (← `order_cash_income`) · Una tabla por moneda · Más reciente primero | `only_cash=1` · `separate_directions=1` · `group_by=method|document_type` · `by_currency=1` · `sort_desc=1` |
| Resumen | Detallar ventas al crédito · Solo pendientes | `credit_list=1` · `only_pending=1` |
| Créditos | Solo pendientes | `only_pending=1` |
| Productos | Venta rápida (grifo) · Incluir anulados | `garage=1` · `include_voided_products=1` |

### Ocultar reportes

`configurations.disabled_cash_reports` (JSON, lista de tipos) guarda lo que el administrador apagó en **Configuración → Reportes de caja**. Vacío o nulo = todo visible, así que a los clientes actuales no les cambia nada. El Cierre de caja no se puede ocultar (`toggleable => false`; `disabledTypes()` descarta esa clave aunque venga en la lista). Ocultar no es desactivar: el alias y la ruta siguen respondiendo a la app móvil y a los enlaces guardados; solo dejan de ofrecerse en el selector. Con todo apagado salvo el Cierre, el modal abre directo el Cierre.

## Flujo

```
index.vue (botón "Reportes") ──▶ partials/reports.vue (modal)
        │  GET /cash-reports/catalog[?all=1]    ← reportes visibles (all=1: todos, con enabled; solo admin)
        └─ GET /cash-reports/generate/{type}/{cash}?format&paper&sections&<opciones>&action
                     │
             CashReportController  ── permiso ──▶ CashReportRenderer
                                                   │  CashReportRegistry::resolve(type, opciones)   (resuelve alias según papel/formato)
                                                   │  CashBookBuilder::build(cash, opciones)
                                                   │     ├─ CashLedger::reconcile()   repone movimientos que falten en la caja abierta
                                                   │     └─ CashLedger: balance() · rows() · creditDocuments() · payablesSummary() · notesForCash() · tipsSummary()
                                                   ├─ PDF  : mPDF + layouts/a4|ticket + partials/header|footer
                                                   └─ Excel: GeneralFormatExport + layouts/excel
```

Parámetros de `generate`: `format` (`pdf`, `excel`), `paper` (`a4`, `ticket80`, `ticket58`), `sections` (lista separada por comas), las opciones de la tabla anterior, `action` (`preview`, `download`). Nombre de archivo: `Caja_{tipo pedido}_{vendedor}_{YYYYMMDD_HHmm}.{pdf|xlsx}` (conserva el alias para que el cliente reconozca su descarga).

## Estructura

```
modules/CashReport/
├─ Http/Controllers/CashReportController.php   catalog() + generate(); validación única de permiso (401)
├─ Routes/web.php                               prefijo cash-reports (auth + locked.tenant)
├─ Services/
│   ├─ CashReportRegistry.php                   reportes, secciones, opciones, alias (resolutores), visibilidad
│   ├─ CashReportRenderer.php                   render() / pdfContent() / excelExport() / payload() / filename()
│   ├─ HeaderDataBuilder.php                    cabecera común (caja, vendedor, estado, cerrada por, impreso por)
│   ├─ Contracts/CashReportBuilderInterface.php build(Cash $cash, array $options): array
│   └─ Builders/
│       ├─ CashBookBuilder.php                  un método por bloque; arma solo las secciones pedidas
│       └─ ProductsBuilder.php                  lines(): líneas vendidas (sin notas, sin NV convertidas, anulados aparte)
└─ Resources/views/
    ├─ layouts/a4 · ticket · excel
    ├─ partials/header · footer
    └─ reports/cash_book_a4 · cash_book_ticket · cash_book_excel   (las tres sirven a los cinco tipos)
```

### Añadir un bloque

1. Calcularlo en `CashLedger` si es dinero (nunca en el builder ni en la vista).
2. Añadir el método en `CashBookBuilder`, dentro de `if (in_array('mi_bloque', $sections))`, y la clave en `CashBookBuilder::SECTIONS` (el orden del array es el de impresión).
3. Registrarlo en `CashReportRegistry::sections()` y en `sections` de los reportes que lo ofrecen. El modal lo muestra automáticamente.
4. Pintarlo en las tres vistas, envuelto en el mismo `@if`.

## Tipos heredados

La app móvil y varias rutas web invocan los reportes antiguos por nombre. `CashReportRegistry::aliases()` los resuelve al reporte nuevo con sus opciones; un mismo tipo antiguo puede abrir reportes distintos según el papel.

| Tipo heredado | Abre |
|---|---|
| `cash_summary` ticket + `summary=1` | Cierre: arqueo · métodos |
| `cash_summary` ticket | Movimientos: métodos · movimientos |
| `cash_summary` A4 / Excel | Movimientos: métodos · concepto×canal · movimientos · crédito (separar y agrupar según configuración) |
| `cash_simple` | Cierre A4: arqueo · métodos · crédito · productos · categorías |
| `summary_daily_operations` | Resumen: concepto×canal · tipo de comprobante · crédito (lista, solo pendientes) · compras por pagar |
| `general_with_payments` | Movimientos agrupados por medio, más reciente primero |
| `income_egress` | Movimientos solo efectivo, con concepto×canal |
| `payments_associated` PDF / Excel | Movimientos solo efectivo, ingresos / una tabla por moneda |
| `income_summary` | Movimientos solo ingresos, por tipo de comprobante, con crédito |
| `products` · `products_garage` | Productos (+ galones con `garage=1`) |
| `cash` (reporte único anterior) | Movimientos, o Cierre si no se pidió `movements` |

Rutas heredadas que siguen respondiendo: `cash/report-a4/{cash}`, `cash/report-ticket/{cash}/{mm}/{summary}`, `cash/simple/report-a4/{cash}`, `cash/report-excel/{cash}`, `cash/report-cash-income-egress/{cash}` (Pos); `cash-reports/summary-daily-operations|general-with-payments|payments-associated-cash|cash-payment-report-excel/{cash}` (Pos); `cash/report/products/{cash}/{is_garage?}`, `cash/report/products-excel/{cash}` (tenant); `cash/report/income-summary/{cash}` (Report); `restaurant/cash/report/{cash}` y `restaurant/cash/report/products/{cash}` (Restaurant); `general-report`, `product-report`, `income-egress-report`, `income-summary-report` (app móvil).

## Reglas del libro que afectan a los reportes

- `CashLedger::reconcile()` corre antes de listar, cerrar e imprimir una caja abierta: repone los movimientos de pagos que no pasaron por el observador. Las cajas cerradas se completan una sola vez con la migración `2026_09_17_130000_tenant_backfill_cash_ledger` (que invoca `cash-ledger:backfill`) o a mano con ese comando.
- Los préstamos bancarios y sus cuotas no pasan por el libro (`CashLedger::OUTSIDE_LEDGER`): se gestionan en finanzas.
- Propinas: `tips.collected` indica si se cobró junto con la venta (lo escribe el POS con `collect_tip`). Para propinas anteriores a esa columna se deduce del exceso de pago sobre el comprobante.
- Un pago en efectivo sin destino con sesión y sin caja abierta se rechaza (`FinanceTrait::defaultPaymentDestination`); con caja abierta se asigna a ella. Los procesos sin sesión conservan el comportamiento anterior.

## Pruebas

`tests/Unit/CashReportRegistryTest.php` (alias, secciones, visibilidad) y `tests/Unit/CashLedgerBalanceTest.php` (identidades del libro: efectivo por moneda, concepto×canal, tipo de comprobante, filtros de filas, reversos, cajas cerradas). Manual de usuario: `docs/caja/manual-usuario.md`.
