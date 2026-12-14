---
title: Consistencia documentos
description: "Encuentra los números faltantes en cada serie de tus facturas, boletas y notas, y cuántos comprobantes hay en cada estado."
sidebar_position: 8
last_update: 2026-11-13
version: Pro 9 (v9.5)
---

# <i class="ti ti-list-numbers"></i> Consistencia documentos

Revisa, serie por serie, si te falta algún número en tus comprobantes. No consulta a SUNAT: solo mira lo que tienes en el sistema. Para comparar con SUNAT, usa el [Validador de documentos](/docs/app/reportes/validador-de-documentos).

Entra a **Reportes** y, en la tarjeta **General**, haz clic en **Consistencia documentos**:

<img class="only-light" src="img/reporte-consistencia.png" alt="Consistencia de documentos con el Rango de fechas (1), Buscar (2), Mostrar columnas (3) y por cada serie el Número inicial y final (4) y los Faltantes (5)">
<img class="only-dark" src="img/reporte-consistencia-dark.png" alt="Consistencia de documentos con el Rango de fechas (1), Buscar (2), Mostrar columnas (3) y por cada serie el Número inicial y final (4) y los Faltantes (5)">

1. **Rango de fechas:** Empieza en el primer día del mes. Puedes elegir hasta 30 días, sin fechas futuras.
2. **Buscar.**
3. **Mostrar columnas:** Agrega los números de cada estado: **Enviados**, **Aceptados**, **Observados**, **Rechazados**, **Anulados** y **Por anular**.
4. **Número inicial** y **Número final:** El primer y el último número de cada serie en el rango; por ejemplo, `FF01` del 216 al 236.
5. **Faltantes:** Los números que faltan entre el inicial y el final. Si está vacío, la serie está completa.

El rango se aplica a la fecha en que se **registró** cada comprobante en el sistema, no a su fecha de emisión.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Encontré números faltantes. ¿Qué hago?**
Busca esos números en la [lista de comprobantes](/docs/app/ventas/lista-de-boletas-y-facturas) y en [Comprobantes pendientes](/docs/app/comprobantes-pendientes/comprobantes-no-enviados). Si no existen, consulta con tu contador.

**Quiero saber si SUNAT tiene mis comprobantes.**
Usa el [Validador de documentos](/docs/app/reportes/validador-de-documentos): consulta en SUNAT el estado de cada comprobante.
