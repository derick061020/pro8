---
title: Eliminar compra anulada
description: "Elimina definitivamente una compra ya anulada, con sus pagos y movimientos de kárdex."
sidebar_position: 3
sidebar_label: DELETE Eliminar compra anulada
---

# Eliminar compra anulada

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--delete">DELETE</span> <code>/api/purchases/{purchase_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Elimina definitivamente una compra **ya anulada**, con sus pagos y movimientos de kárdex.

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador accede a todos los registros; un vendedor solo a los que registró él (o en los que figura como vendedor). Si el registro existe pero es de otro vendedor responde `403`.

**Permisos adicionales del usuario** (se activan en *3. Usuarios*): editar exige `edit_purchase`, anular `annular_purchase` y eliminar `delete_purchase`. Sin el permiso responde `403`.

**Errores:** `409` si la compra no está anulada (anúlala primero) o si alguno de sus pagos pertenece a una caja cerrada; `403` sin permiso `delete_purchase`; `404`.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `purchase_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Eliminada

```json
{
  "success": true,
  "data": {
    "id": 77
  },
  "message": "Compra eliminada con éxito"
}
```

### 409 — No anulada

```json
{
  "success": false,
  "message": "Solo se puede eliminar una compra anulada. Anúlala primero."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="delete" data-path="/api/purchases/{purchase_id}"></div>
