---
title: Antes de empezar
description: "Usuarios de la empresa."
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Usuarios: antes de empezar

**Quién puede usarlo:** solo usuarios de tipo administrador (`type = admin`). Con el token de un vendedor responde `403`.

Usuarios de la empresa. **No existe eliminar**: un usuario con comprobantes, cajas o pagos a su nombre se **inhabilita** con *Activar / inhabilitar usuario*. Un usuario inhabilitado aparece con `active: false` y el texto `(SUSPENDIDO)` agregado a su nombre.

El token de acceso de un usuario **nunca** se devuelve en estos endpoints; se obtiene con el login de ese usuario.

Si el plan contratado tiene límite de usuarios activos y se alcanzó, crear o activar usuarios responde `409` con el mensaje del límite.
