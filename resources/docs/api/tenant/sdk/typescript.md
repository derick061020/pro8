---
title: TypeScript
description: Cliente TypeScript vinculado a las secciones de esta API.
sidebar_position: 3
sidebar_label: TypeScript
---

# TypeScript

Cliente generado en `sdks/typescript`. Paquete `pro9-api` (`typescript-fetch`) en `sdks/typescript`. El host va en `Configuration.basePath` y el Bearer en `accessToken`. El host de esta API es el subdominio de la empresa (`tenant_url`).

Regenerar todos los lenguajes: `bash scripts/generate-api-sdks.sh`.

## Facturas

`TenantDominioDelClienteComprobantesApi.actualizarEstadoDeComprobante`

`POST /api/documents/updatedocumentstatus`

- [Actualizar estado del documento](/docs/api/tenant/facturas/actualizar-estado)

`TenantDominioDelClienteComprobantesApi.emitirComprobanteFacturaBoletaNota`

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

`TenantDominioDelClienteComprobantesApi.enviarComprobanteASunat`

`POST /api/documents/send`

- [Enviar XML a SUNAT](/docs/api/tenant/facturas/enviar-xml)
- [Enviar factura generada offline](/docs/api/tenant/facturas/offline)

`TenantDominioDelClienteComprobantesApi.listarComprobantesPorRangoDeFechas`

`GET /api/documents/lists/{startDate}/{endDate}`

- [Listar documentos por fechas](/docs/api/tenant/facturas/listado-por-fechas)

## Boletas

`TenantDominioDelClienteComprobantesApi.actualizarEstadoDeComprobante`

`POST /api/documents/updatedocumentstatus`

- [Actualizar estado de boleta](/docs/api/tenant/boletas/actualizar-estado)

`TenantDominioDelClienteComprobantesApi.emitirComprobanteFacturaBoletaNota`

`POST /api/documents`

- [Boleta de contingencia](/docs/api/tenant/boletas/contingencia)
- [Boleta de exportación](/docs/api/tenant/boletas/exportacion)
- [Boleta gravada](/docs/api/tenant/boletas/gravada)

## Notas de crédito y débito

`TenantDominioDelClienteComprobantesApi.emitirComprobanteFacturaBoletaNota`

`POST /api/documents`

- [Nota de crédito (factura)](/docs/api/tenant/notas/credito-factura)
- [Nota de crédito sin external_id](/docs/api/tenant/notas/credito-sin-external-id)
- [Nota de débito (factura)](/docs/api/tenant/notas/debito-factura)
- [Nota de débito sin external_id](/docs/api/tenant/notas/debito-sin-external-id)

## Notas de venta

`TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.crearNotaDeVenta`

`POST /api/sale-note`

- [Crear nota de venta](/docs/api/tenant/notas-de-venta/crear)

`TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.generarComprobanteDesdeNotaDeVenta`

`POST /api/sale-note/{id}/generate-cpe`

- [Generar CPE desde nota de venta](/docs/api/tenant/notas-de-venta/generar-cpe)

## Resúmenes

`TenantDominioDelClienteComprobantesApi.crearResumenDiario`

`POST /api/summaries`

- [Registrar y enviar resumen](/docs/api/tenant/resumenes/registrar)

`TenantDominioDelClienteComprobantesApi.consultarTicketDeResumen`

`POST /api/summaries/status`

- [Consultar ticket de resumen](/docs/api/tenant/resumenes/ticket)

## Anulación de facturas

`TenantDominioDelClienteComprobantesApi.comunicacionDeBajaAnulacion`

`POST /api/voided`

- [Registrar anulación de factura](/docs/api/tenant/anulacion-facturas/registrar)

`TenantDominioDelClienteComprobantesApi.consultarTicketDeAnulacion`

`POST /api/voided/status`

- [Consultar ticket de anulación](/docs/api/tenant/anulacion-facturas/ticket)

## Anulación de boletas

`TenantDominioDelClienteComprobantesApi.crearResumenDiario`

`POST /api/summaries`

- [Anular boletas con resumen](/docs/api/tenant/anulacion-boletas/registrar)

`TenantDominioDelClienteComprobantesApi.consultarTicketDeResumen`

`POST /api/summaries/status`

- [Consultar ticket de anulación de boleta](/docs/api/tenant/anulacion-boletas/ticket)

## Guías de remisión

`TenantDominioDelClienteGuasDeRemisinApi.emitirGuiaTransportista31`

`POST /api/dispatch-carrier`

- [Transportista pagador del flete](/docs/api/tenant/guias-remision/carrier-flete)
- [Guía transportista (carrier)](/docs/api/tenant/guias-remision/carrier)

`TenantDominioDelClienteGuasDeRemisinApi.enviarGuiaASunat`

`POST /api/dispatches/send`

- [Enviar guía de remisión](/docs/api/tenant/guias-remision/enviar)

`TenantDominioDelClienteGuasDeRemisinApi.emitirGuiaDeRemisionRemitente09`

`POST /api/dispatches`

- [Remitente con transporte privado](/docs/api/tenant/guias-remision/privado)
- [Remitente con transporte público](/docs/api/tenant/guias-remision/publico)
- [Guía de remisión remitente](/docs/api/tenant/guias-remision/remitente)
- [Guía de remisión transportista](/docs/api/tenant/guias-remision/transportista-guia)

`TenantDominioDelClienteGuasDeRemisinApi.consultarTicketDeGuia`

`POST /api/dispatches/status_ticket`

- [Consultar ticket de guía](/docs/api/tenant/guias-remision/ticket)

## Cotizaciones

`TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.crearCotizacion`

`POST /api/quotations`

- [Generar cotización](/docs/api/tenant/cotizaciones/crear)

`TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.listarCotizaciones`

`GET /api/quotations/list`

- [Listar cotizaciones](/docs/api/tenant/cotizaciones/listar)

## Clientes

`TenantDominioDelClienteClientesYProveedoresApi.crearClienteProveedorAppClasica`

`POST /api/person`

- [Crear cliente](/docs/api/tenant/clientes/crear)

`TenantDominioDelClienteClientesYProveedoresApi.listarPersonas`

`GET /api/persons/{type}/records`

- [Listar clientes](/docs/api/tenant/clientes/listar)

## Productos

`TenantDominioDelClienteComprobantesApi.buscarProductos`

`GET /api/document/search-items`

- [Buscar productos](/docs/api/tenant/productos/buscar)
- [Listar productos](/docs/api/tenant/productos/listar)

`TenantDominioDelClienteProductosEInventarioApi.crearProductoAppClasica`

`POST /api/item`

- [Registrar producto](/docs/api/tenant/productos/crear)

`TenantDominioDelClienteProductosEInventarioApi.actualizarProductoAppClasica`

`POST /api/items/{id}/update`

- [Editar producto](/docs/api/tenant/productos/editar)

## Inventario

`TenantDominioDelClienteProductosEInventarioApi.actualizarProductoAppClasica`

`POST /api/items/{id}/update`

- [Actualizar producto desde inventario](/docs/api/tenant/inventario/actualizar)

`TenantDominioDelClienteProductosEInventarioApi.inventarioTransaccionIngresoSalida`

`POST /api/inventory/transaction`

- [Ingreso de inventario](/docs/api/tenant/inventario/ingresos)
- [Salida de inventario](/docs/api/tenant/inventario/salidas)

## Retenciones

`TenantDominioDelClienteComprobantesApi.emitirRetencion`

`POST /api/retentions`

- [Generar retención](/docs/api/tenant/retenciones/crear)

## Percepciones

`TenantDominioDelClienteComprobantesApi.emitirPercepcion`

`POST /api/perceptions`

- [Generar percepción](/docs/api/tenant/percepciones/crear)
