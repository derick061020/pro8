---
title: Antes de empezar
description: "Caja chica / turno de caja"
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Caja: antes de empezar

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

Caja chica / turno de caja: apertura, consulta, cierre con arqueo, reportes en PDF y asociación de ventas a la caja. Los cobros en efectivo con destino `cash` entran a la **caja abierta del usuario autenticado**, por lo que la integración debe aperturar una caja antes de cobrar en efectivo.

- Una caja tiene estado `state`: `true` = aperturada, `false` = cerrada.
- Un usuario solo puede tener **una caja abierta** a la vez.
- Una caja cerrada **con arqueo** es un registro auditable: no se edita ni se elimina.

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`. Algunos endpoints de esta sección devuelven otros formatos; cada página indica el suyo.
