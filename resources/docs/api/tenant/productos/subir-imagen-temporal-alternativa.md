---
title: Subir imagen temporal (alternativa)
description: "Igual que Subir imagen temporal (vista previa); acepta además gif."
sidebar_position: 13
sidebar_label: POST Subir imagen temporal (alternativa)
---

# Subir imagen temporal (alternativa)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/item/upload</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Igual que *Subir imagen temporal (vista previa)*; acepta además `gif`.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `file` | archivo | Sí | `jpg`, `jpeg`, `png`, `gif`, `svg` o `webp`. |
| `type` | string | No | Prefijo del archivo temporal. |

**Errores:**
- Tipo no permitido o archivo no recibido: HTTP 200 con `success: false`.

## Cuerpo

`Content-Type: multipart/form-data`

| Campo | Tipo | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `file` | archivo | sí |  | Imagen. |
| `type` | texto | sí | `items` | Prefijo del archivo temporal. |

## Respuestas

### 200 — Imagen

```json
{
  "success": true,
  "data": {
    "filename": "gaseosa.jpg",
    "temp_path": "/tmp/itemAbC123",
    "temp_image": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD..."
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/item/upload"></div>
