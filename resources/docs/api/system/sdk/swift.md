---
title: Swift
description: Cliente Swift vinculado a las secciones de esta API.
sidebar_position: 11
sidebar_label: Swift
---

# Swift

Cliente generado en `sdks/swift`. Proyecto `Pro9Api` en `sdks/swift`. Cada sección es una clase `…API`. El host se cambia en la configuración del cliente. El host de esta API es el host del administrador (`system_url`).

Regenerar todos los lenguajes: `bash scripts/generate-api-sdks.sh`.

## Autenticación

`SistemaDominioCentralAPI.loginSystem`

`POST /api/login{systemMarker}`

- [Iniciar sesión de administrador](/docs/api/system/autenticacion/login)

## Tenants (Empresas)

`SistemaDominioCentralAPI.crearTenant`

`POST /api/tenants`

- [Crear nueva empresa / tenant](/docs/api/system/tenants/store)

## Planes

`SistemaDominioCentralAPI.listarPlanes`

`GET /api/plans`

- [Listar planes disponibles](/docs/api/system/planes/records)

## Revendedores (Resellers)

`SistemaDominioCentralAPI.resellerDetalle`

`POST /api/reseller/detail`

- [Detalle de clientes del revendedor](/docs/api/system/resellers/detail)

`SistemaDominioCentralAPI.resellerLimites`

`GET /api/reseller/detailsLimitReseller`

- [Consultar límite de clientes contratados](/docs/api/system/resellers/limit-reseller)

`SistemaDominioCentralAPI.resellerBloquearAdministrador`

`POST /api/reseller/lockedAdmin`

- [Bloqueo global de administración](/docs/api/system/resellers/locked-admin)

`SistemaDominioCentralAPI.resellerBloquearTenant`

`POST /api/reseller/lockedTenant`

- [Bloquear o desbloquear un tenant individual](/docs/api/system/resellers/locked-tenant)

## Auto-registro de Tenants

`SistemaDominioCentralAPI.autoregistroConsultarRuc`

`GET /api/guest-register/service/ruc/{number}`

- [Consultar datos de RUC en SUNAT](/docs/api/system/auto-registro/check-ruc)

`SistemaDominioCentralAPI.autoregistroDatosIniciales`

`GET /api/guest-register`

- [Obtener configuración de auto-registro](/docs/api/system/auto-registro/init)

`SistemaDominioCentralAPI.autoregistroCrearTenant`

`POST /api/guest-register`

- [Registrar nuevo tenant con autoactivación](/docs/api/system/auto-registro/register)

## Partners de Restaurantes

`SistemaDominioCentralAPI.sociosDeRestauranteListar`

`GET /api/restaurant/partner/list`

- [Listar partners de restaurantes](/docs/api/system/partners-restaurantes/list)

`SistemaDominioCentralAPI.sociosDeRestauranteBuscar`

`POST /api/restaurant/partner/search`

- [Buscar partners de restaurantes](/docs/api/system/partners-restaurantes/search)

`SistemaDominioCentralAPI.sociosDeRestauranteCrear`

`POST /api/restaurant/partner/store`

- [Registrar nuevo partner de restaurante](/docs/api/system/partners-restaurantes/store)

## Notificaciones WhatsApp

`SinDominioFijoCualquierHostWhatsAppNotifyAPI.enviarArchivoMultimedia`

`POST /api/whatsapp-notify/media`

- [Enviar archivo multimedia por WhatsApp](/docs/api/system/whatsapp/media)

`SinDominioFijoCualquierHostWhatsAppNotifyAPI.enviarPdf`

`POST /api/whatsapp-notify/pdf`

- [Enviar comprobante PDF por WhatsApp](/docs/api/system/whatsapp/pdf)

`SinDominioFijoCualquierHostWhatsAppNotifyAPI.enviarTexto`

`POST /api/whatsapp-notify/text`

- [Enviar mensaje de texto por WhatsApp](/docs/api/system/whatsapp/text)

## Búsqueda Pública de Comprobantes

`SinDominioFijoCualquierHostPblicasAPI.consultaPublicaDeComprobantes`

`POST /api/consultas/search`

- [Buscar y validar comprobante electrónico](/docs/api/system/busqueda-comprobantes/search)

## Servicios Extra y Métricas

`SistemaDominioCentralAPI.consumoDeApidocsPorCliente`

`GET /api/extra-services/client-usage-apidocs`

- [Consultar métricas de consumo de API por tenant](/docs/api/system/servicios-extra/client-usage)
