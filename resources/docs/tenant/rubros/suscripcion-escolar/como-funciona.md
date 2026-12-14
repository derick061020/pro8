---
title: Cómo funciona Suscripción Escolar
description: "Cobra matrículas y pensiones de tu colegio: registras a los padres y sus hijos, matriculas a cada alumno y el sistema genera todos sus recibos de pago."
sidebar_position: 1
last_update: 2026-11-11
version: Pro 9 (v9.5)
---

# <i class="ti ti-school"></i> Cómo funciona Suscripción Escolar

Con **Suscripción Escolar** cobras la matrícula y las pensiones de tus alumnos. Registras a cada padre con sus hijos, armas los planes de matrícula y pensión, y al matricular a un alumno el sistema genera de una vez todos sus **recibos de pago** del año, a nombre del padre.

:::info Antes de empezar
- El menú **Suscripción Escolar** aparece si tu plan incluye el módulo. Si no lo ves, pídele a tu proveedor del sistema que lo active. Es una función **Beta**.
- Registra como **servicio** la matrícula y la pensión, con su precio; por ejemplo, `Matrícula escolar 2027` a S/ 350.00 y `Pensión escolar 2027` a S/ 450.00. Mira [Registrar un producto](/docs/app/productos/registrar-un-producto).
- Ten una serie de **nota de venta** (por ejemplo, `NV01`) y una de **boleta** en tu sucursal: mira [Sucursales y series](/docs/app/configuracion/sucursales-y-series). Sin serie de nota de venta, la matrícula se guarda sin recibos.
- Abre tu [caja](/docs/app/finanzas/caja-general) para cobrar.
:::

---

## <i class="ti ti-route"></i> 1. El recorrido

1. **[Grados y secciones](/docs/app/rubros/suscripcion-escolar/grados-y-secciones):** Los grados y secciones de tu colegio.
2. **[Padres e hijos](/docs/app/rubros/suscripcion-escolar/padres-e-hijos):** El padre, que paga, y sus hijos, que estudian.
3. **[Planes](/docs/app/rubros/suscripcion-escolar/planes):** La matrícula y la pensión, cada una en su plan.
4. **[Matrículas](/docs/app/rubros/suscripcion-escolar/matriculas):** El alumno, su plan, su grado y su sección. Al guardar se generan todos sus recibos.
5. **[Recibos de pago](/docs/app/rubros/suscripcion-escolar/recibos-de-pago):** Registras cada pago y emites la boleta o factura.

Por ejemplo, al matricular a Mateo en **Pensión 2027** (10 pensiones mensuales desde marzo) se generan los recibos `NV01-7` a `NV01-16`, del 1 de marzo al 1 de diciembre de 2027.

---

## <i class="ti ti-receipt-2"></i> 2. Qué son los recibos de pago

Cada recibo es una **nota de venta** a nombre del padre, con el hijo, el grado y la sección. Nace **Pendiente** y pasa a **Pagado** cuando registras el pago. Por eso:

- Los recibos también aparecen en [Notas de venta](/docs/app/ventas/notas-de-venta).
- Todas las pensiones del año aparecen desde el primer día como deuda por cobrar, también las de meses futuros.
- El PDF del recibo muestra al padre y el servicio con el mes, por ejemplo `Pensión escolar 2027 - Marzo`, pero no al hijo, el grado ni la sección.

Este menú no hace nada solo: no envía avisos ni crea recibos nuevos después de matricular.

---

## <i class="ti ti-help"></i> Preguntas frecuentes

**¿Es lo mismo que el menú Suscripción?**
No. [Suscripción](/docs/app/rubros/suscripcion) cobra órdenes periódicas y emite boleta o factura al marcar el pago. Los dos comparten los planes: un plan creado en un menú también aparece en el otro.

**¿Los hijos aparecen como clientes?**
Sí. Padres e hijos se guardan como clientes, así que también los ves en [Clientes](/docs/app/clientes/clientes) y en el buscador de clientes al vender.
