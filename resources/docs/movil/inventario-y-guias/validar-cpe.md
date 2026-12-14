---
title: Validar comprobantes con SUNAT
sidebar_label: 3. Validar CPE
icon: shield-check
sidebar_position: 3
description: "Cómo consultar en la app Búho Pro el estado ante SUNAT de una factura, boleta o nota, tuya o de un proveedor, escaneando su QR o con sus datos."
updated: 2026-11-18
---

# Validar comprobantes con SUNAT

Con **Validar CPE** consultas en SUNAT el estado de un comprobante electrónico: si SUNAT lo aceptó, lo rechazó o fue anulado. Sirve para los comprobantes de tu empresa y para los que recibes de otras, por ejemplo la factura de un proveedor antes de registrar la compra.

:::note
La consulta usa el acceso a SUNAT que tu proveedor configura en el facturador. Si responde *"Error de consulta"*, pídele que lo revise.
:::

## 1. Abre el validador

Toca el atajo **Validar** o el módulo **Validar CPE** en el inicio. Tienes dos caminos:

- **Escanear QR**: apunta la cámara al código QR impreso en el comprobante. La app lee el RUC del emisor, el tipo, la serie, el número, el total y la fecha, y valida sola.
- **Ingresar manualmente**: escribes los datos tú (paso 2).

## 2. Ingresa los datos

<img class="only-light" src="img/app-pro-validar.png" alt="Ingreso manual con el tipo de comprobante (1), el RUC del emisor (2), la serie y el número (3), el total y la fecha de emisión (4) y Validar (5)">
<img class="only-dark" src="img/app-pro-validar-dark.png" alt="Ingreso manual con el tipo de comprobante (1), el RUC del emisor (2), la serie y el número (3), el total y la fecha de emisión (4) y Validar (5)">

1. **Tipo de comprobante**: **Factura**, **Boleta**, **Nota de Crédito** o **Nota de Débito**.
2. **RUC del emisor**: el RUC de la empresa que emitió el comprobante, de 11 dígitos. Déjalo vacío si el comprobante es de tu empresa.
3. **Serie** y **Número**, por ejemplo F001 y 2381.
4. **Total** y **Fecha de emisión** en formato año-mes-día (2026-11-09).
5. Toca **Validar**.

Todos los campos son obligatorios, menos el RUC del emisor.

## 3. Lee el resultado

| Resultado | Qué significa |
|---|---|
| **Aceptado por SUNAT** | El comprobante es válido. |
| **Rechazado por SUNAT** | SUNAT no lo aceptó. Si es tuyo, revísalo en el facturador; si es de un proveedor, pídele que lo corrija. |
| **Anulado en SUNAT** | El comprobante fue dado de baja y ya no es válido. |
| **No existe en SUNAT** | SUNAT no tiene ese comprobante. Revisa el RUC, la serie, el número, el total y la fecha. |
| **Error de consulta** | No se pudo consultar. Revisa tu conexión, o pide a tu proveedor que revise el acceso a SUNAT. |

Debajo aparece el estado del comprobante y el de la empresa emisora (RUC) cuando SUNAT los devuelve. Toca **Nueva validación** para consultar otro.
