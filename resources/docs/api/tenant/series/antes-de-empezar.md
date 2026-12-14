---
title: Antes de empezar
description: "Series de numeración por establecimiento y tipo de documento."
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Series: antes de empezar

**Quién puede usarlo:** solo usuarios de tipo administrador (`type = admin`). Con el token de un vendedor responde `403`. (los endpoints marcados ** están disponibles para cualquier usuario autenticado).

Series de numeración por establecimiento y tipo de documento. El número correlativo de cada comprobante lo asigna la plataforma automáticamente.

Tipos de documento (`document_type_id`, catálogo SUNAT 01 más tipos internos):

| Código | Documento | Formato de la serie |
|---|---|---|
| `01` | Factura electrónica | `F` + 3 caracteres alfanuméricos (p. ej. `F001`, `FF01`). En contingencia: 4 dígitos (`0001`). |
| `03` | Boleta de venta electrónica | `B` + 3 caracteres (p. ej. `B001`). En contingencia: 4 dígitos. |
| `07` | Nota de crédito | 4 caracteres (p. ej. `FC01` para facturas, `BC01` para boletas). |
| `08` | Nota de débito | 4 caracteres (p. ej. `FD01`, `BD01`). |
| `09` | Guía de remisión remitente | 4 caracteres (p. ej. `T001`). |
| `31` | Guía de remisión transportista | 4 caracteres (p. ej. `V001`). |
| `80` | Nota de venta (documento interno, no se envía a SUNAT) | 4 caracteres (p. ej. `NV01`). |

Solo las facturas (`01`) y boletas (`03`) tienen validación estricta de formato; para el resto usa 4 caracteres en mayúsculas, como exige SUNAT. Si la empresa está en el régimen NRUS solo puede crear series de boleta (`03`) y nota de venta (`80`).

Una serie **en uso** (`in_use: true`, ya tiene comprobantes emitidos) no puede cambiar su número ni su tipo de documento, ni su correlativo, ni eliminarse.
