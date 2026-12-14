---
title: Planes
description: "Crea los planes que vendes a tus clientes: precio, días de prueba, límites de uso y módulos sugeridos."
sidebar_position: 6
last_update: 2026-10-30
version: Pro 9 (v9.5)
---

# <i class="ti ti-package"></i> Planes

Un **plan** es cada paquete que vendes a tus clientes: su precio y cuánto pueden usar el sistema (usuarios, comprobantes, sucursales, ventas y mensajes de WhatsApp). Cada cliente tiene un plan, que eliges al [crearlo](/docs/admin/panel-admin/crear-empresa).

Para entrar, haz clic en **Planes** en el menú lateral.

<img class="only-light" src="img/planes-vista-general.png" alt="Pantalla Planes con las tarjetas de los planes NRUS, Ilimitado, Básico y Pyme y el botón Nuevo resaltado">
<img class="only-dark" src="img/planes-vista-general-dark.png" alt="Pantalla Planes con las tarjetas de los planes NRUS, Ilimitado, Básico y Pyme y el botón Nuevo resaltado">

---

## <i class="ti ti-id-badge"></i> 1. Tarjeta de cada plan

<img class="only-light" src="img/planes-tarjeta.png" alt="Tarjeta del plan Pyme con la etiqueta Popular (1), el precio (2), las características (3), el switch Visible en listados (4) y los botones Eliminar plan y Editar plan (5)">
<img class="only-dark" src="img/planes-tarjeta-dark.png" alt="Tarjeta del plan Pyme con la etiqueta Popular (1), el precio (2), las características (3), el switch Visible en listados (4) y los botones Eliminar plan y Editar plan (5)">

1. **Popular:** Marca el plan que quieres recomendar. Se destaca donde tus clientes ven los planes: al registrarse solos y en la sección **Cuenta** de su sistema. Solo un plan puede ser popular: para cambiarlo, pasa el mouse sobre otra tarjeta y pulsa **Marcar popular**.
2. **Precio:** En soles; por ejemplo, S/ 79.
3. **Características:** Los límites del plan. Por ejemplo, **10 usuarios** o **Ventas ilimitadas**.
4. **Visible en listados:** Desactívalo para que el plan ya no aparezca al crear clientes ni al registrarse. Los clientes que ya lo tienen no se ven afectados.
5. **Eliminar plan** y **Editar plan:** Borran o cambian el plan.

:::note Nota
Algunos planes vienen con el sistema (por ejemplo, **NRUS** e **Ilimitado**) y son de solo lectura: no tienen los botones **Eliminar plan** ni **Editar plan**.
:::

:::note Nota
La tarjeta siempre dice "Servicio facturado mensualmente". El periodo real de cobro (mensual, anual, etc.) lo eliges en cada cliente.
:::

:::danger Peligro
**Eliminar plan** no se puede deshacer. Solo puedes eliminar un plan que ningún cliente tenga asignado; si alguno lo tiene, verás un error. Si ya no quieres ofrecerlo, desactiva **Visible en listados**.
:::

---

## <i class="ti ti-edit"></i> 2. Crea o edita un plan

Haz clic en **Nuevo** (arriba a la derecha) o en **Editar plan** dentro de una tarjeta.

<img class="only-light" src="img/planes-formulario.png" alt="Formulario Editar Plan del plan Básico con los campos numerados del 1 al 9, desde Nombre hasta Régimen NRUS">
<img class="only-dark" src="img/planes-formulario-dark.png" alt="Formulario Editar Plan del plan Básico con los campos numerados del 1 al 9, desde Nombre hasta Régimen NRUS">

1. **Nombre:** Hasta 11 caracteres; por ejemplo, `Básico`.
2. **Dias de prueba:** Marca la casilla **Días de prueba** y escribe cuántos días; por ejemplo, `7`. Así la primera orden de pago de cada cliente nuevo vence en 7 días, en lugar del mismo día en que lo creas (ver [Pagos](/docs/admin/panel-admin/pagos)).
3. **Precio:** El precio sugerido; por ejemplo, `59`. Al asignar el plan a un cliente se copia a su **Precio**, que puedes cambiar solo para ese cliente.
4. **Límite de usuarios:** Cuántos usuarios puede crear el cliente. Marca **Ilimitado** para no poner tope.
5. **Límite de documentos:** Cuántos comprobantes puede emitir en cada ciclo de facturación (el periodo de cobro de cada cliente). Marca **Incluir notas de venta** para que también cuenten.
6. **Límite de sucursales:** Cuántos establecimientos puede crear.
7. **Límite de ventas mensual:** Monto máximo en soles que puede vender al mes. Marca **Incluir notas de venta** para sumarlas al monto.
8. **Límite de mensajes de WhatsApp (Ciclo Facturación):** Cuántos mensajes de WhatsApp puede enviar en cada ciclo.
9. **Régimen NRUS:** Actívalo para planes de clientes en el NRUS (Nuevo Régimen Único Simplificado, el régimen de SUNAT para pequeños negocios). Fija el plan en 1 sucursal y hasta S/ 8000 de ventas al mes. Si escribes un límite mayor, se ajusta solo a S/ 8000.

Pulsa **Guardar** al terminar.

:::warning Advertencia
Los límites solo se aplican a los clientes que tengan activado el control correspondiente en el Dashboard: **Limitar Doc.**, **Limitar Usuarios**, **Limitar Sucursales** y **Limitar Ventas (Mes)** (ver [Columnas adicionales](/docs/admin/panel-admin/dashboard#columnas-adicionales)). Si el control está apagado, el cliente puede pasar el límite.
:::

:::note Nota
Si cambias un plan que ya tienen algunos clientes, parte de los cambios (por ejemplo, el límite de documentos y los módulos) les llega cuando guardas su ficha con **Editar** en el Dashboard.
:::

### Módulos predeterminados sugeridos

Esta sección es opcional. Haz clic en **Módulos predeterminados sugeridos (Opcional)** para abrirla.

<img class="only-light" src="img/planes-modulos.png" alt="Sección Módulos predeterminados sugeridos del plan Básico con el giro Básico elegido (1) y sus módulos marcados en Habilitar módulos (2) y Habilitar apps (3)">
<img class="only-dark" src="img/planes-modulos-dark.png" alt="Sección Módulos predeterminados sugeridos del plan Básico con el giro Básico elegido (1) y sus módulos marcados en Habilitar módulos (2) y Habilitar apps (3)">

1. **Giro de negocio (opcional):** Marca de una vez los módulos de un rubro; por ejemplo, **Básico** o **Restaurante**. **Completo** marca todos. Los giros se configuran en [Giros de negocio](/docs/admin/panel-admin/giros-de-negocio).
2. **Habilitar módulos:** Los menús del sistema. Pulsa la flecha para ver las opciones de cada menú.
3. **Habilitar apps:** Funciones adicionales, como **Ecommerce** o **Hoteles**.

Cuando eliges este plan al crear un cliente, sus módulos ya vienen marcados en la sección **Módulos** del formulario. Puedes ajustarlos para ese cliente (ver [Crear cliente](/docs/admin/panel-admin/crear-empresa#3-modulos)).

:::note Nota
Con **Régimen NRUS** activo, algunos módulos llevan la etiqueta **No Recomendado**. Puedes activarlos, pero no están probados con ese régimen.
:::
