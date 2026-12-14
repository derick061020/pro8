---
title: Liquidaciones de compra
description: "Cuando le compras a una persona que no puede darte comprobante, como un productor sin RUC, emite tú la liquidación de compra: suma el stock, registra el pago y se envía a SUNAT."
sidebar_position: 3
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-file-dollar"></i> Liquidaciones de compra

La **liquidación de compra** es el comprobante que emites **tú, como comprador**, cuando le compras a una persona que no puede darte factura ni boleta; por ejemplo, un productor que solo tiene DNI. Al generarla, el sistema suma el stock de lo que compraste, registra el pago y la envía a SUNAT.

:::info Antes de empezar
- Tu sucursal necesita una serie de **LIQUIDACIÓN DE COMPRA**, como `LL01`. Revísala con el botón **Series** de tu sucursal: mira [Revisa tus sucursales y series](/docs/app/empieza-aqui/primeros-pasos#3-revisa-tus-sucursales-y-series).
- Registra al vendedor como proveedor, con su **dirección** y su **ubigeo** completos: SUNAT rechaza la liquidación si falta alguno. Mira [Proveedores](/docs/app/compras/proveedores#2-llena-la-direccion).
- La dirección de tu sucursal también debe estar completa.
:::

---

## <i class="ti ti-file-plus"></i> Llena la liquidación

Haz clic en **Comprobantes avanzados** en el menú lateral, luego en **Liquidaciones de compra**, y pulsa **Nuevo**:

<img class="only-light" src="img/liquidacion-nueva.png" alt="Nueva liquidación de compra con Serie (1), Fec Emisión (2), Proveedor (3), Moneda (4), Observaciones (5), Agregar Producto (6), el producto agregado (7), los totales (8), Condición de pago (9), el pago (10) y Generar (11)">
<img class="only-dark" src="img/liquidacion-nueva-dark.png" alt="Nueva liquidación de compra con Serie (1), Fec Emisión (2), Proveedor (3), Moneda (4), Observaciones (5), Agregar Producto (6), el producto agregado (7), los totales (8), Condición de pago (9), el pago (10) y Generar (11)">

1. **Serie:** Ya viene elegida; por ejemplo, `LL01`.
2. **Fec Emisión:** La fecha de hoy.
3. **Proveedor:** A quién le compras; por ejemplo, **Juan Quispe Mamani**, con DNI. Si no está registrado, créalo con **[+ Nuevo]**.
4. **Moneda** y **Tipo de cambio:** Por defecto, **Soles**.
5. **Observaciones:** Opcional; por ejemplo, `Compra de arroz a granel`.
6. **Agregar Producto:** En la ventana, busca el producto, escribe la **Cantidad** y el **Precio Unitario**, elige el **Almacén de destino** y pulsa **Agregar**. Por ejemplo, 500 kg de **Arroz Costeño a granel** a `3.20`.
7. **Producto agregado:** Con su **Valor Unitario**, su **Precio Unitario** y su **Total**. Quítalo con el tacho.
8. **Totales:** **OP.GRAVADA**, **IGV** y **TOTAL**; por ejemplo, **S/ 1,600.00**.
9. **Condición de pago:** Elige **Contado**. Empieza vacía: si no la eliges, la liquidación se guarda sin pago.
10. **Pago:** La **Forma de pago**, **Desde** qué caja o cuenta pagas, una **Referencia** opcional y el **Monto**. Por ejemplo, **Transferencia** desde la cuenta del **BCP**, con la referencia `Op. 004587123`. Con **Agregar pago** divides el pago en varias formas.
11. **Generar:** Aparece cuando hay al menos un producto.

Al generar, el sistema envía la liquidación a SUNAT y vuelve a la lista.

:::warning Advertencia
Si pagas en **Efectivo** desde la caja, la caja debe tener ese efectivo. Si no alcanza, el sistema no genera la liquidación: dice, por ejemplo, "En la caja hay S/ 271.40 en efectivo y el pago es de S/ 1,600.00". Paga con otro medio o registra primero los cobros pendientes.
:::

---

## <i class="ti ti-arrows-exchange"></i> Qué pasa después

- **Stock:** Lo que compraste se suma al **Almacén de destino**. Lo ves en el [Reporte Kardex](/docs/app/inventario/reporte-kardex).
- **Dinero:** El pago sale de la caja o de la cuenta que elegiste en **Desde**. Lo ves en el [Balance](/docs/app/finanzas/balance).
- **Lista:** En **Liquidaciones de compra** ves el **Estado** de cada liquidación (por ejemplo, **Aceptado**), sus totales y sus descargas **XML**, **PDF** y **CDR**. Cada usuario ve solo las liquidaciones que emitió.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Mi liquidación quedó "Rechazado".**
SUNAT la rechazó. Lo más común es que falte la dirección o el ubigeo del proveedor o de tu sucursal. Complétalos y emite una nueva liquidación.

**¿Puedo emitir una liquidación a alguien con RUC?**
El sistema lo permite, pero la liquidación es para quien no puede darte comprobante. Si tu proveedor tiene RUC, pídele su factura y regístrala en [Compras](/docs/app/compras/registrar-una-compra).

**¿Qué afectación de IGV elijo?**
La que corresponde al producto que compras. Si no sabes cuál, consúltalo con tu contador.
