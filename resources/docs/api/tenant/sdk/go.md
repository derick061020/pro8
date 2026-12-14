---
title: Go
description: Cliente Go vinculado a las secciones de esta API.
sidebar_position: 7
sidebar_label: Go
---

# Go

Cliente generado en `sdks/go`. Módulo `pro9` en `sdks/go`. El tipo de cada sección termina en `APIService`. El host es el server de `Configuration`. El host de esta API es el subdominio de la empresa (`tenant_url`).

Regenerar todos los lenguajes: `bash scripts/generate-api-sdks.sh`.

## Facturas

`TenantDominioDelClienteComprobantesAPIService.ActualizarEstadoDeComprobante`

`POST /api/documents/updatedocumentstatus`

- [Actualizar estado del documento](/docs/api/tenant/facturas/actualizar-estado)

`TenantDominioDelClienteComprobantesAPIService.EmitirComprobanteFacturaBoletaNota`

`POST /api/documents`

- [Factura con anticipos](/docs/api/tenant/facturas/anticipos)
- [Factura con guía adicional](/docs/api/tenant/facturas/campo-adicional-guia)
- [Factura con cargo global](/docs/api/tenant/facturas/cargo-global)
- [Factura de contingencia](/docs/api/tenant/facturas/contingencia)
- [Factura con descuento global y lineal](/docs/api/tenant/facturas/descuento-global-lineal)
- [Factura con descuento global](/docs/api/tenant/facturas/descuento-global)
- [Factura con descuento lineal](/docs/api/tenant/facturas/descuento-lineal)
- [Factura con detracción](/docs/api/tenant/facturas/detraccion)
- [Factura con documento relacionado](/docs/api/tenant/facturas/documento-relacionado)
- [Factura gravada en dólares](/docs/api/tenant/facturas/dolares)
- [Factura exonerada con impuesto a la bolsa](/docs/api/tenant/facturas/exonerada-bolsa)
- [Factura exonerada](/docs/api/tenant/facturas/exonerada)
- [Factura de exportación](/docs/api/tenant/facturas/exportacion)
- [Factura gratuita](/docs/api/tenant/facturas/gratuita)
- [Factura gravada y gratuita](/docs/api/tenant/facturas/gravada-gratuita)
- [Factura gravada](/docs/api/tenant/facturas/gravada)
- [Factura con impuesto a la bolsa](/docs/api/tenant/facturas/impuesto-bolsa)
- [Factura inafecta](/docs/api/tenant/facturas/inafecta)
- [Factura al contado](/docs/api/tenant/facturas/pago-contado)
- [Factura a crédito](/docs/api/tenant/facturas/pago-credito)
- [Factura con pagos](/docs/api/tenant/facturas/pagos)
- [Factura con placa en el ítem](/docs/api/tenant/facturas/placa)
- [Factura gravada sin enviar](/docs/api/tenant/facturas/sin-enviar)

`TenantDominioDelClienteComprobantesAPIService.EnviarComprobanteASunat`

`POST /api/documents/send`

- [Enviar XML a SUNAT](/docs/api/tenant/facturas/enviar-xml)
- [Enviar factura generada offline](/docs/api/tenant/facturas/offline)

`TenantDominioDelClienteComprobantesAPIService.ListarComprobantesPorRangoDeFechas`

`GET /api/documents/lists/{startDate}/{endDate}`

- [Listar documentos por fechas](/docs/api/tenant/facturas/listado-por-fechas)

## Boletas

`TenantDominioDelClienteComprobantesAPIService.ActualizarEstadoDeComprobante`

`POST /api/documents/updatedocumentstatus`

- [Actualizar estado de boleta](/docs/api/tenant/boletas/actualizar-estado)

`TenantDominioDelClienteComprobantesAPIService.EmitirComprobanteFacturaBoletaNota`

`POST /api/documents`

- [Boleta de contingencia](/docs/api/tenant/boletas/contingencia)
- [Boleta de exportación](/docs/api/tenant/boletas/exportacion)
- [Boleta gravada](/docs/api/tenant/boletas/gravada)

## Notas de crédito y débito

`TenantDominioDelClienteComprobantesAPIService.EmitirComprobanteFacturaBoletaNota`

`POST /api/documents`

- [Nota de crédito (factura)](/docs/api/tenant/notas/credito-factura)
- [Nota de crédito sin external_id](/docs/api/tenant/notas/credito-sin-external-id)
- [Nota de débito (factura)](/docs/api/tenant/notas/debito-factura)
- [Nota de débito sin external_id](/docs/api/tenant/notas/debito-sin-external-id)

## Notas de venta

`TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosAPIService.CrearNotaDeVenta`

`POST /api/sale-note`

- [Crear nota de venta](/docs/api/tenant/notas-de-venta/crear)

`TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosAPIService.GenerarComprobanteDesdeNotaDeVenta`

`POST /api/sale-note/{id}/generate-cpe`

- [Generar CPE desde nota de venta](/docs/api/tenant/notas-de-venta/generar-cpe)

## Resúmenes

`TenantDominioDelClienteComprobantesAPIService.CrearResumenDiario`

`POST /api/summaries`

- [Registrar y enviar resumen](/docs/api/tenant/resumenes/registrar)

`TenantDominioDelClienteComprobantesAPIService.ConsultarTicketDeResumen`

`POST /api/summaries/status`

- [Consultar ticket de resumen](/docs/api/tenant/resumenes/ticket)

## Anulación de facturas

`TenantDominioDelClienteComprobantesAPIService.ComunicacionDeBajaAnulacion`

`POST /api/voided`

- [Registrar anulación de factura](/docs/api/tenant/anulacion-facturas/registrar)

`TenantDominioDelClienteComprobantesAPIService.ConsultarTicketDeAnulacion`

`POST /api/voided/status`

- [Consultar ticket de anulación](/docs/api/tenant/anulacion-facturas/ticket)

## Anulación de boletas

`TenantDominioDelClienteComprobantesAPIService.CrearResumenDiario`

`POST /api/summaries`

- [Anular boletas con resumen](/docs/api/tenant/anulacion-boletas/registrar)

`TenantDominioDelClienteComprobantesAPIService.ConsultarTicketDeResumen`

`POST /api/summaries/status`

- [Consultar ticket de anulación de boleta](/docs/api/tenant/anulacion-boletas/ticket)

## Guías de remisión

`TenantDominioDelClienteGuasDeRemisinAPIService.EmitirGuiaTransportista31`

`POST /api/dispatch-carrier`

- [Transportista pagador del flete](/docs/api/tenant/guias-remision/carrier-flete)
- [Guía transportista (carrier)](/docs/api/tenant/guias-remision/carrier)

`TenantDominioDelClienteGuasDeRemisinAPIService.EnviarGuiaASunat`

`POST /api/dispatches/send`

- [Enviar guía de remisión](/docs/api/tenant/guias-remision/enviar)

`TenantDominioDelClienteGuasDeRemisinAPIService.EmitirGuiaDeRemisionRemitente09`

`POST /api/dispatches`

- [Remitente con transporte privado](/docs/api/tenant/guias-remision/privado)
- [Remitente con transporte público](/docs/api/tenant/guias-remision/publico)
- [Guía de remisión remitente](/docs/api/tenant/guias-remision/remitente)
- [Guía de remisión transportista](/docs/api/tenant/guias-remision/transportista-guia)

`TenantDominioDelClienteGuasDeRemisinAPIService.ConsultarTicketDeGuia`

`POST /api/dispatches/status_ticket`

- [Consultar ticket de guía](/docs/api/tenant/guias-remision/ticket)

## Cotizaciones

`TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosAPIService.CrearCotizacion`

`POST /api/quotations`

- [Generar cotización](/docs/api/tenant/cotizaciones/crear)

`TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosAPIService.ListarCotizaciones`

`GET /api/quotations/list`

- [Listar cotizaciones](/docs/api/tenant/cotizaciones/listar)

## Clientes

`TenantDominioDelClienteClientesYProveedoresAPIService.CrearClienteProveedorAppClasica`

`POST /api/person`

- [Crear cliente](/docs/api/tenant/clientes/crear)

`TenantDominioDelClienteClientesYProveedoresAPIService.ListarPersonas`

`GET /api/persons/{type}/records`

- [Listar clientes](/docs/api/tenant/clientes/listar)

## Productos

`TenantDominioDelClienteComprobantesAPIService.BuscarProductos`

`GET /api/document/search-items`

- [Buscar productos](/docs/api/tenant/productos/buscar)
- [Listar productos](/docs/api/tenant/productos/listar)

`TenantDominioDelClienteProductosEInventarioAPIService.CrearProductoAppClasica`

`POST /api/item`

- [Registrar producto](/docs/api/tenant/productos/crear)

`TenantDominioDelClienteProductosEInventarioAPIService.ActualizarProductoAppClasica`

`POST /api/items/{id}/update`

- [Editar producto](/docs/api/tenant/productos/editar)

## Inventario

`TenantDominioDelClienteProductosEInventarioAPIService.ActualizarProductoAppClasica`

`POST /api/items/{id}/update`

- [Actualizar producto desde inventario](/docs/api/tenant/inventario/actualizar)

`TenantDominioDelClienteProductosEInventarioAPIService.InventarioTransaccionIngresoSalida`

`POST /api/inventory/transaction`

- [Ingreso de inventario](/docs/api/tenant/inventario/ingresos)
- [Salida de inventario](/docs/api/tenant/inventario/salidas)

## Retenciones

`TenantDominioDelClienteComprobantesAPIService.EmitirRetencion`

`POST /api/retentions`

- [Generar retención](/docs/api/tenant/retenciones/crear)

## Percepciones

`TenantDominioDelClienteComprobantesAPIService.EmitirPercepcion`

`POST /api/perceptions`

- [Generar percepción](/docs/api/tenant/percepciones/crear)
