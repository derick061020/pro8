---
title: SIRE
description: "Descarga la propuesta de SUNAT de tu registro de ventas o de compras de un periodo y compárala con tus comprobantes: las diferencias de total se marcan en rojo."
sidebar_position: 5
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-building-bank"></i> SIRE

En el **SIRE** (Sistema Integrado de Registros Electrónicos), SUNAT te arma una **propuesta** de tu registro de ventas y de compras con los comprobantes que tiene. Desde el sistema pides esa propuesta y la comparas, comprobante por comprobante, con lo que registraste tú.

:::info Antes de empezar
Guarda tus credenciales de SUNAT en **Configuración y más › Empresa**, en la tarjeta **Entorno del sistema**: el **Usuario secundario SOL** con su clave, y el **Client ID** y el **Client Secret** de la API de SUNAT. Son las mismas que usan las guías de remisión. Si aún no tienes el usuario secundario, mira [Crea tu usuario secundario SOL](/docs/app/informate/usuario-secundario-sol); para guardarlo, mira [Conexión con SUNAT](/docs/app/configuracion/empresa/datos-de-tu-empresa#2-conexion-con-sunat) y [Configura tus guías de remisión electrónicas](/docs/app/informate/credenciales-guia-de-remision), donde se explica cómo sacar el Client ID.
:::

---

## <i class="ti ti-arrows-diff"></i> Compara la propuesta de SUNAT con tus ventas

Haz clic en **Contabilidad** en el menú lateral, luego en **SIRE** y en **Ventas**. Para tus compras, elige **Compras**: la pantalla es la misma.

<img class="only-light" src="img/sire-ventas.png" alt="SIRE Ventas con Año (1), Periodo (2), Enviar (3), el Ticket Actual con su Estado (4), Consultar (5), la comparación SUNAT y sistema con una diferencia en rojo (6) y Aceptar Propuesta (7)">
<img class="only-dark" src="img/sire-ventas-dark.png" alt="SIRE Ventas con Año (1), Periodo (2), Enviar (3), el Ticket Actual con su Estado (4), Consultar (5), la comparación SUNAT y sistema con una diferencia en rojo (6) y Aceptar Propuesta (7)">

1. **Año:** El ejercicio, con su estado en SUNAT; por ejemplo, **2026 - Pendiente**.
2. **Periodo:** El mes, con su estado; por ejemplo, **202610 Pendiente** (octubre de 2026).
3. **Enviar:** Pide a SUNAT la propuesta de ese periodo. SUNAT no la entrega al instante: te da un **ticket**.
4. **Ticket Actual** y **Estado:** El número del pedido y en qué va. Cuando dice **Terminado**, la propuesta está lista. El sistema recuerda el ticket en tu navegador, así que puedes salir y volver a consultarlo.
5. **Consultar:** Pregunta a SUNAT por el ticket. Si la propuesta tiene muchos comprobantes, cambia la **Página** para ver los siguientes.
6. **Comparación:** Cada comprobante de la propuesta sale en una fila **SUNAT** y, debajo, el mismo comprobante en tu sistema, en una fila **PRO-5**. Si los totales no coinciden, la fila de SUNAT se marca con un borde rojo; por ejemplo, la factura `FF01-187`: S/ 316.06 en SUNAT y S/ 361.06 en el sistema.
7. **Aceptar Propuesta:** Solo en **Ventas**. Acepta en SUNAT la propuesta del periodo.

| Estado del ticket | Qué significa |
|---|---|
| **No solicitado** | Recién pediste la propuesta: pulsa **Consultar**. |
| **Cargado (solicitado)**, **Validando Archivo (en proceso)** o **En proceso** | SUNAT la está preparando. Vuelve a consultar en unos minutos. |
| **Terminado** | Lista: aparece la comparación. |
| **Procesado con Errores** | SUNAT no pudo armar la propuesta. Vuelve a pedirla con **Enviar**. |

:::danger Peligro
Acepta la propuesta solo cuando tu contador haya revisado las diferencias. Al aceptarla, la propuesta de SUNAT pasa a ser tu registro de ventas del periodo.
:::

:::note Nota
La comparación parte de la propuesta de SUNAT: un comprobante que está en tu sistema pero no en SUNAT no aparece en la tabla. Para revisarlos, compara con tu [registro de ventas](/docs/app/contabilidad/exportar-reporte).
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Año y Periodo aparecen vacíos.**
El sistema no pudo conectarse con SUNAT. Revisa el **Usuario secundario SOL**, su clave, el **Client ID** y el **Client Secret** en **Entorno del sistema**.

**Un comprobante sale solo con su fila SUNAT.**
Ese comprobante no está registrado en el sistema con la misma serie y número. Revisa si lo emitiste desde otro sistema.

**Al entrar a SIRE, el sistema me lleva a otra pantalla.**
Tu usuario no tiene el permiso **Reporte resumido - Ventas**, que también da acceso a SIRE. Pídeselo al administrador.
