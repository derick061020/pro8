---
sidebar_position: 1
sidebar_label: Catálogo
title: Catálogo de errores SUNAT
slug: /sunat-errores/
description: Códigos de error, rechazo y observación de SUNAT y OSE, agrupados por tipo y categoría.
sidebar_custom_props:
  icon: book
---

# Catálogo de errores SUNAT

Cuando Pro 9 envía un comprobante, SUNAT (o el OSE) responde con un **código numérico**. Ese código dice si el envío falló, si el XML se rechazó o si el documento se aceptó con observaciones.

El menú de la izquierda es **solo de errores SUNAT**. Las novedades de Pro 9 están en su propio menú.

:::note[SUNAT]
Catálogo de códigos de la facturación electrónica de **SUNAT**. Aplica al envío directo a SUNAT y al envío a través de un **OSE**.
:::

<div class="typeGrid">
  <div class="typeCard typeCard--servicio">
    <span><svg class="docs-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M22.61 16.95A5 5 0 0 0 18 10h-1.26a8 8 0 0 0-7.05-6M5 5a8 8 0 0 0-4 7h1.26a5 5 0 0 0 9.74 1.95M1 1l22 22"/></svg> Error de servicio</span>
    <strong>0100–0499</strong>
    <p>No se procesó el envío. Hay que reenviar.</p>
  </div>
  <div class="typeCard typeCard--rechazo">
    <span><svg class="docs-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg> Rechazo</span>
    <strong>1000–3999</strong>
    <p>El comprobante no se acepta. Hay que corregir y volver a emitir.</p>
  </div>
  <div class="typeCard typeCard--observacion">
    <span><svg class="docs-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> Observación</span>
    <strong>4000–4338</strong>
    <p>El comprobante sí se acepta, con un aviso para corregir.</p>
  </div>
</div>

## Por tipo

- [Errores de servicio](/docs/admin/sunat-errores/servicio) — autenticación, ZIP y lote
- [Rechazos](/docs/admin/sunat-errores/rechazos) — estructura XML y reglas de negocio
- [Observaciones](/docs/admin/sunat-errores/observaciones) — aceptado con aviso

## Categorías

| Categoría | Códigos | Tipo |
| --- | --- | --- |
| [Servicio, autenticación y envío](/docs/admin/sunat-errores/servicio/servicio-envio) | 0100–0499 | Error de servicio |
| [Estructura del XML](/docs/admin/sunat-errores/rechazos/estructura-xml) | 1000–1999 | Rechazo |
| [Facturas: emisor, ítems e impuestos](/docs/admin/sunat-errores/rechazos/facturas) | 2000–2099 | Rechazo |
| [Notas de crédito y débito](/docs/admin/sunat-errores/rechazos/notas-credito-debito) | 2100–2209 | Rechazo |
| [Resúmenes diarios y bajas](/docs/admin/sunat-errores/rechazos/resumenes-bajas) | 2210–2324 | Rechazo |
| [Certificado, plazos y homologación](/docs/admin/sunat-errores/rechazos/certificados-plazos) | 2325–2399 | Rechazo |
| [Boletas y reglas generales](/docs/admin/sunat-errores/rechazos/boletas-reglas) | 2400–2499 | Rechazo |
| [Anticipos y guías de remisión](/docs/admin/sunat-errores/rechazos/anticipos-guias) | 2500–2599 | Rechazo |
| [Validaciones adicionales](/docs/admin/sunat-errores/rechazos/validaciones-adicionales) | 2600–2699 | Rechazo |
| [Cambio de moneda, GRE y percepción](/docs/admin/sunat-errores/rechazos/documentos-relacionados) | 2700–2799 | Rechazo |
| [Percepción, IVAP y receptor](/docs/admin/sunat-errores/rechazos/percepcion-ivap) | 2800–2899 | Rechazo |
| [Servicios públicos](/docs/admin/sunat-errores/rechazos/servicios-publicos) | 2900–2999 | Rechazo |
| [UBL 2.1 y catálogos](/docs/admin/sunat-errores/rechazos/ubl-catalogos) | 3000–3099 | Rechazo |
| [Tributos y tipos de operación](/docs/admin/sunat-errores/rechazos/tributos-operaciones) | 3100–3199 | Rechazo |
| [Notas y operación UBL 2.1](/docs/admin/sunat-errores/rechazos/notas-ubl21) | 3200–3999 | Rechazo |
| [Observaciones generales](/docs/admin/sunat-errores/observaciones/observaciones-generales) | 4000–4099 | Observación |
| [Observaciones de guías y traslado](/docs/admin/sunat-errores/observaciones/observaciones-guias) | 4100–4199 | Observación |
| [Observaciones de totales y cálculos](/docs/admin/sunat-errores/observaciones/observaciones-totales) | 4200–4338 | Observación |

## Códigos que suelen verse primero

| Código | Qué suele significar |
| --- | --- |
| `0100` | SUNAT no pudo responder. Reintentar. |
| `0102` / `0103` / `0104` | Usuario o clave SOL incorrectos. |
| `0111` / `0113` | El usuario no está afiliado o no tiene perfil de factura electrónica. |
| `0154` | El RUC del XML no coincide con el usuario que envía. |
| `0402` | Esa serie-número ya fue enviada. |
| `1032` / `1033` | El comprobante ya estaba informado (anulado/rechazado o con otros datos). |
| `2010` / `2011` | El contribuyente no está activo o no está habido. |
| `2325`–`2328` | Problema con el certificado digital (baja, vencido o revocado). |
| `2329` | Fecha de emisión fuera del plazo permitido. |
| `2396` | Monto mayor a S/ 700 sin documento de identidad del cliente. |
| `4000+` | Aceptado con observación: revisa el detalle, no es un rechazo. |

Usa la búsqueda del sitio (o `Ctrl` + `K`) para localizar un código concreto.
