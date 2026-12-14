---
title: Validador de documentos
description: "Consulta en SUNAT el estado de tus comprobantes, compáralo con el del sistema y regulariza los que no coinciden."
sidebar_position: 9
last_update: 2026-11-13
version: Pro 9 (v9.5)
---

# <i class="ti ti-checklist"></i> Validador de documentos

Consulta en SUNAT el estado real de tus comprobantes y lo compara con el del sistema.

:::info Antes de empezar
- Tus comprobantes deben haberse emitido en **producción**: el validador no sirve en modo demo.
- Guarda tus credenciales de consulta integrada en **Configuración y más › Empresa**, en la tarjeta **Consulta integrada de CPE - Validador de documentos**: mira [Validador de documentos y pagos en línea](/docs/app/configuracion/empresa/datos-de-tu-empresa#3-validador-de-documentos-y-pagos-en-linea).
:::

Entra a **Reportes** y, en la tarjeta **General**, haz clic en **Validador de documentos**:

<img class="only-light" src="img/reporte-validador.png" alt="Validador de documentos con Tipo comprobante y Serie (1), Número inicial y final (2), Validar documentos (3), Regularizar documentos (4), y por cada factura su Estado sistema (5) y su Estado Sunat (6)">
<img class="only-dark" src="img/reporte-validador-dark.png" alt="Validador de documentos con Tipo comprobante y Serie (1), Número inicial y final (2), Validar documentos (3), Regularizar documentos (4), y por cada factura su Estado sistema (5) y su Estado Sunat (6)">

1. **Tipo comprobante** y **Serie:** Factura, boleta, nota de crédito o nota de débito, y la serie que quieres revisar; por ejemplo, `FF01`.
2. **Número inicial** y **Número final:** El número inicial es obligatorio. Para revisar varios comprobantes, escribe también el final; por ejemplo, del `230` al `237`.
3. **Validar documentos:** Consulta en SUNAT cada comprobante del rango. **Limpiar** borra los filtros.
4. **Regularizar documentos:** Aparece cuando hay resultados. Lo explicamos abajo.
5. **Estado sistema:** El estado que tiene el comprobante en tu sistema; por ejemplo, **ACEPTADO**, **ENVIADO**, **POR ANULAR** o **REGISTRADO**.
6. **Estado Sunat:** El que tiene en SUNAT: **ACEPTADO**, **ANULADO** o **NO EXISTE**. Si no existe, debajo verás si tienes su CDR de aceptación en el sistema (**CDR aceptado en el sistema**) o no (**Sin CDR aceptado en el sistema**).

La tabla también muestra el **Entorno** en que se emitió cada comprobante y el **Código** que devuelve SUNAT: `1` aceptado, `2` anulado y `0` no existe.

En el ejemplo, la FF01-232 está **ENVIADO** en el sistema pero SUNAT ya la tiene **ACEPTADO**, y la FF01-234 está **POR ANULAR** pero SUNAT ya la anuló.

## <i class="ti ti-refresh"></i> Regularizar los estados

Si los estados no coinciden, pulsa **Regularizar documentos** y confirma con **Regularizar**. El sistema cambia el estado de tus comprobantes al que tiene SUNAT y te muestra el resultado:

<img class="only-light" src="img/reporte-validador-resultado.png" alt="Resultado de Regularizar documentos con el aviso Estados regularizados correctamente (1) y por cada factura su Descripción (2) y si su estado se actualizó (3)">
<img class="only-dark" src="img/reporte-validador-resultado-dark.png" alt="Resultado de Regularizar documentos con el aviso Estados regularizados correctamente (1) y por cada factura su Descripción (2) y si su estado se actualizó (3)">

1. **Estados regularizados correctamente:** El proceso terminó.
2. **Descripción:** Qué pasó con cada comprobante; por ejemplo, *El estado del CPE fue actualizado* o *Estado de sunat igual al del sistema*.
3. **¿Estado actualizado?:** **SI** si el sistema cambió el estado.

Las columnas **Estado sistema** y **Estado Sunat** de esta ventana muestran el código de cada estado: `01` Registrado, `03` Enviado, `05` Aceptado, `07` Observado, `09` Rechazado, `11` Anulado y `13` Por anular.

### Si el comprobante no existe en SUNAT

Lo que pasa depende de los días que tiene desde su fecha de emisión y de tus **Días de plazo de envío**:

- **Tiene menos días que el plazo:** Pasa a **Registrado**, para que lo envíes.
- **Tiene los mismos días que el plazo o más:** Pasa a **Rechazado**. Ya no se puede enviar y tienes que emitir uno nuevo.
- **Tienes su CDR de aceptación en el sistema:** No se cambia, tenga los días que tenga.

Por ejemplo, con el plazo de 4 días, una factura emitida el 11 de noviembre que regularizas el 13 tiene 2 días: pasa a **Registrado**. La FF01-235 del ejemplo se emitió el 6 de noviembre, tiene 7 días y pasó a **Rechazado** (código `09`).

Los **Días de plazo de envío** están en **Configuración avanzada › Contable › Plazos de envío**: mira [Plazos de envío y anulación](/docs/app/configuracion/empresa/configuracion-avanzada#plazos-de-envio-y-anulacion).

:::warning Revisa los días antes de regularizar
Los comprobantes que no existen en SUNAT y tienen tantos días como tus **Días de plazo de envío**, o más, pasan a **Rechazado**. Si nunca cambiaste los días, son 4.

Para ver o cambiar los días, entra a **Configuración avanzada › Contable › Plazos de envío** y activa **Restringir fecha de comprobante**.
:::

:::warning Advertencia
**Regularizar documentos** revisa y cambia **todos** los comprobantes del rango, no solo los de la página que ves.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Dice "No ha configurado correctamente el campo client_id o client_secret".**
Faltan tus credenciales de consulta integrada. Guárdalas en **Configuración y más › Empresa**.

**Pulso Validar documentos y no pasa nada.**
Revisa que hayas escrito el **Número inicial**: es obligatorio.

**En Estado Sunat dice "ERROR EN LA BUSQUEDA".**
SUNAT no respondió la consulta de ese comprobante. Vuelve a pulsar **Validar documentos** en unos minutos. Al regularizar, esos comprobantes no se cambian.

**Quiero saber si me falta algún número en una serie.**
Usa [Consistencia documentos](/docs/app/reportes/consistencia-documentos): te muestra los números que faltan, serie por serie.
