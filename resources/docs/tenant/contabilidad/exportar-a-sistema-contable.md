---
title: Exportar a un sistema contable
sidebar_label: Exportar formatos - Sis. Contable
description: "Descarga las ventas de un mes en el formato que importa tu sistema contable: CONCAR, SISCONT, FOXCONT, CONTASIS, ADSOFT, SUMERIUS o EJB."
sidebar_position: 2
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-file-export"></i> Exportar a un sistema contable

Si tu contador usa un sistema contable, descarga tus ventas del mes en el formato que ese sistema importa. Así no tiene que digitarlas.

:::info Antes de empezar
Para CONCAR, CONCAR SIMPLE, SISCONT, SISCONT EXCEL, CONTASIS y EJB EXCEL, configura primero las cuentas contables de tu empresa: haz clic en **Configuración y más**, luego en **Configuraciones Globales**, y en la sección **Avanzado** abre **Avanzado - Contable**. Pídele las cuentas a tu contador.
:::

---

## <i class="ti ti-download"></i> Descarga tus ventas

Haz clic en **Contabilidad** en el menú lateral y luego en **Exportar formatos - Sis. Contable**:

<img class="only-light" src="img/exportar-sistema-contable.png" alt="Exportar formatos con Periodo (1), la lista Exportar a con los sistemas contables (2) y Generar (3)">
<img class="only-dark" src="img/exportar-sistema-contable-dark.png" alt="Exportar formatos con Periodo (1), la lista Exportar a con los sistemas contables (2) y Generar (3)">

1. **Periodo:** El mes; por ejemplo, `10/2026`.
2. **Exportar a:** El sistema de tu contador.
3. **Generar:** Descarga el archivo.

| Exportar a | Archivo | Qué trae |
|---|---|---|
| **CONCAR** | Excel | El asiento de cada venta, línea por línea. Facturas, boletas y notas de crédito y débito. |
| **CONCAR SIMPLE** | Excel | El asiento de cada venta, por total, IGV y base. |
| **SISCONT** | Texto (`.txt`) | Facturas y boletas, en el formato de importación de SISCONT. |
| **SISCONT EXCEL** | Excel | Facturas y boletas. |
| **FOXCONT** | Excel | Facturas y boletas, con base, IGV, ICBPER, exonerado y total. |
| **CONTASIS** | Excel | Facturas y boletas. |
| **ADSOFT** | Excel | El registro de ventas de facturas y boletas. |
| **SUMERIUS** | Excel | Facturas y boletas. |
| **EJB EXCEL** | Excel | Facturas, boletas y notas, con las cuentas que configuras con el botón de engranaje. |

Con **EJB EXCEL**, al lado de la lista aparece un botón de engranaje: ábrelo, pulsa **Agregar** y elige la cuenta en soles y en dólares de cada tipo de comprobante. Pulsa **Guardar**.

:::note Nota
Todos los formatos traen solo **ventas** con comprobante electrónico. Las compras y las notas de venta no salen. Los comprobantes anulados salen con monto `0` o marcados como anulados, según el formato.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Al generar, sale un error.**
Revisa que las cuentas contables estén configuradas en **Avanzado - Contable** (en **Configuraciones Globales**). Con **EJB EXCEL**, revisa también que cada tipo de comprobante tenga su cuenta.

**Mi sistema contable no está en la lista.**
Usa [Exportar reporte](/docs/app/contabilidad/exportar-reporte), que da el registro de ventas en Excel con el formato de SUNAT.
