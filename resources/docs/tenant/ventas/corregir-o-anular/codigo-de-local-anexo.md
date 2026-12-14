---
title: Rechazo por código de local anexo
sidebar_label: Código de local anexo
description: "Por qué SUNAT rechaza un comprobante con el mensaje El código de local anexo consignado no se encuentra declarado en el RUC, y cómo corregirlo."
sidebar_position: 5
last_update: 2026-11-23
version: Pro 9 (v9.5)
---

# <i class="ti ti-building-off"></i> Rechazo por código de local anexo

Al emitir una factura, boleta o nota, SUNAT la rechaza con este mensaje:

> El código de local anexo consignado no se encuentra declarado en el RUC - Detalle: ... error: El Establecimiento Anexo es invalido

Cada comprobante lleva el **código del local** desde donde se emite, y SUNAT lo compara con los locales de tu RUC. Si el código no está entre ellos, rechaza el comprobante.

El sistema toma ese código de la sucursal con la que emites: es el **Código Domicilio Fiscal** que pusiste al registrarla en **Sucursales & Series**.

---

## <i class="ti ti-search"></i> Por qué pasa

- **El código está mal escrito.** Por ejemplo, la oficina principal se registró con `0001`, pero su código en SUNAT es `0000`.
- **El local no está declarado en SUNAT.** Abriste una tienda o almacén nuevo, pero aún no lo agregaste como establecimiento anexo en tu RUC.
- **El local se dio de baja en SUNAT.** El anexo existía, pero ya no está activo en tu RUC.

---

## <i class="ti ti-list-check"></i> 1. Revisa los códigos en SUNAT

1. Entra a la [Consulta RUC de SUNAT](https://e-consultaruc.sunat.gob.pe/) y busca tu RUC.
2. Pulsa **Establecimiento(s) Anexo(s)**. Verás la lista de tus locales, cada uno con su código de 4 dígitos.

El domicilio fiscal, es decir, tu dirección principal, siempre es `0000`. Cada anexo tiene su propio código; por ejemplo, `0001` o `0002`.

:::tip ¿El local no aparece?
Decláralo como establecimiento anexo en SUNAT, desde **SUNAT Operaciones en Línea** o en un centro de servicios. Cuando ya aparezca en la Consulta RUC, vuelve a emitir.
:::

---

## <i class="ti ti-building-store"></i> 2. Compara con tu sucursal

En el sistema, haz clic en **Configuración y más** y luego en **Sucursales & Series**. Busca la sucursal con la que emitiste y mira su **Código**:

<img class="only-light" src="/docs/app/configuracion/img/cfg-sucursales.png" alt="Sucursales Oficina Principal y Tienda Ate, cada una con su Código de domicilio fiscal (2)">
<img class="only-dark" src="/docs/app/configuracion/img/cfg-sucursales-dark.png" alt="Sucursales Oficina Principal y Tienda Ate, cada una con su Código de domicilio fiscal (2)">

Ese código tiene que ser **igual** al que muestra SUNAT para ese local.

---

## <i class="ti ti-tool"></i> 3. Corrige el código

El **Código Domicilio Fiscal** de una sucursal no se puede cambiar después de registrarla. Tienes dos caminos:

- **Registra una sucursal nueva** con el código correcto, crea sus series y asigna a tus usuarios a esa sucursal. Mira [Sucursales y series](/docs/app/configuracion/sucursales-y-series#2-registra-una-sucursal) y [Usuarios y permisos](/docs/app/configuracion/usuarios-y-permisos).
- **Pide a tu proveedor del sistema** que corrija el código de la sucursal, si prefieres seguir con la misma sucursal y las mismas series.

:::info Si el error es solo en SUNAT
Si el código de tu sucursal está bien y solo faltaba declarar el local en SUNAT, no cambies nada en el sistema: cuando el local aparezca en la Consulta RUC, emite de nuevo.
:::

---

## <i class="ti ti-file-plus"></i> 4. Emite un comprobante nuevo

El comprobante rechazado no se corrige ni se vuelve a enviar. Cuando el código ya coincida, emite uno **nuevo** y avísale a tu cliente que ese es el válido. Mira [Ver el motivo de rechazo de un comprobante](/docs/app/ventas/corregir-o-anular/motivo-de-rechazo#3-emite-un-comprobante-nuevo).

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Con la oficina principal emito bien y con la otra sucursal no.**
Lo más probable es que el código de esa sucursal no coincida con su anexo en SUNAT, o que el local aún no esté declarado. Revisa los pasos 1 y 2 con esa sucursal.

**¿Qué código pongo si solo tengo un local?**
`0000`, que es el código de tu domicilio fiscal.

**¿Este error también sale en las guías de remisión?**
Sí. En las guías, SUNAT lo devuelve como **observación**: la guía se acepta, pero conviene corregir el código para las siguientes.
