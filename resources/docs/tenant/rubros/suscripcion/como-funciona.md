---
title: Cómo funciona Suscripción
description: "Cobra cada mes, quincena o año a tus clientes suscritos: el sistema crea las órdenes de cobro, tú marcas el pago y se emite la boleta o factura."
sidebar_position: 1
last_update: 2026-11-11
version: Pro 9 (v9.5)
---

# <i class="ti ti-calendar-month"></i> Cómo funciona Suscripción

Con **Suscripción** cobras de forma periódica a tus clientes: una canasta mensual, una membresía, un servicio de reparto. Creas un **plan** con su precio y frecuencia, suscribes a cada cliente y el sistema prepara una **orden de cobro** para cada periodo. Cuando el cliente paga, marcas la orden como pagada y el sistema emite su boleta o factura.

:::info Antes de empezar
- El menú **Suscripción** aparece si tu plan incluye el módulo. Si no lo ves, pídele a tu proveedor del sistema que lo active. **Pagos pendientes** y **Recordatorios de pago** se activan por separado.
- Registra como **servicio** lo que vas a cobrar; por ejemplo, `Canasta familiar premium`. El plan solo acepta servicios.
- Registra a tus clientes en [Clientes](/docs/app/clientes/clientes), con su **correo** si les vas a enviar avisos.
- Ten series de boleta y factura en tu sucursal: mira [Sucursales y series](/docs/app/configuracion/sucursales-y-series).
- Para enviar avisos por correo, configura el [Correo](/docs/app/configuracion/empresa/correo) de tu empresa.
:::

---

## <i class="ti ti-route"></i> 1. El recorrido de un cobro

1. **[Plan](/docs/app/rubros/suscripcion/planes):** Qué cobras, cuánto y cada cuánto; por ejemplo, `Canasta familiar premium`, S/ 199.90 al mes.
2. **[Suscripción](/docs/app/rubros/suscripcion/suscribe-a-un-cliente):** El cliente y su plan. Al guardarla se crea la primera orden de cobro, por ejemplo `SO-0003`, con vencimiento en la fecha del primer cobro.
3. **[Cobro](/docs/app/rubros/suscripcion/cobra-las-ordenes):** Cuando el cliente paga, cambias la orden a **Pagado**. El sistema emite la boleta o la factura y registra el pago en tu caja.
4. **Siguiente periodo:** El sistema crea la siguiente orden unos días antes de su vencimiento y, si la configuras, envía [recordatorios de pago](/docs/app/rubros/suscripcion/recordatorios-de-pago).

Al suscribir no se emite ningún comprobante: el comprobante sale recién cuando marcas el pago.

---

## <i class="ti ti-clock-play"></i> 2. Lo que el sistema hace solo

Cada día, sin que hagas nada:

| Hora | Qué hace |
|---|---|
| **08:00** | Crea la siguiente orden de cobro de cada suscripción, los días antes del vencimiento que indiques en **Recordatorios de pago** (por defecto, 1 día). |
| **08:30** | Pasa a **Expirado** las órdenes que llegaron a su vencimiento sin pagarse. |
| La hora de cada regla | Envía los recordatorios de pago que programaste. |

Estas tareas necesitan que las tareas programadas del servidor estén activas: mira [Tareas programadas](/docs/app/configuracion/avanzado/tareas-programadas).

:::warning Advertencia
Si registras una suscripción con un primer cobro de hace más de un periodo, el sistema no crea las órdenes que debió crear más de 7 días atrás. Registra cada suscripción con su fecha de primer cobro real y reciente.
:::

---

## <i class="ti ti-tags"></i> 3. Los estados

**Estado de la orden de cobro:**

| Estado | Qué significa |
|---|---|
| **Pendiente** | Esperando el pago. |
| **Pagado** | Cobrada; tiene su boleta o factura. |
| **Expirado** | Llegó a su vencimiento sin pagarse. En los filtros de **Pagos pendientes** se llama **Vencido**. |
| **Rechazado** | El pago no se concretó. |
| **Cancelado** | Ya no se cobrará. |

**Estado de la suscripción**, en la lista de **Suscripciones**:

| Estado | Qué significa |
|---|---|
| **En prueba** | El cliente está en sus días de prueba gratis. |
| **Activa** | Se le sigue cobrando. |
| **Vencida** | Ya pasó la fecha de su último cobro. |

---

## <i class="ti ti-help"></i> Preguntas frecuentes

**¿Es lo mismo que Suscripción Escolar?**
No. [Suscripción Escolar](/docs/app/rubros/suscripcion-escolar) es otro menú, para colegios, que genera notas de venta por matrícula y pensión. Los dos comparten los planes: un plan creado en un menú también aparece en el otro.

**¿Qué es el plan Matricula Escolar de S/ 1.00?**
Es un plan de ejemplo que trae el sistema. No tiene productos: no lo uses para suscribir. Puedes desactivarlo en [Planes](/docs/app/rubros/suscripcion/planes).

**¿Se generan cuentas por cobrar?**
No. Las órdenes pendientes solo se ven en este menú. El comprobante se emite al contado cuando marcas el pago.
