---
title: C#
description: Cliente C# vinculado a las secciones de esta API.
sidebar_position: 6
sidebar_label: C#
---

# C#

Cliente generado en `sdks/csharp`. Paquete `Pro9.Api` (`net8.0`) en `sdks/csharp`. El host va en `BasePath` de la configuración. Los métodos son asíncronos (`…Async`). El host de esta API es el host del administrador (`system_url`).

Regenerar todos los lenguajes: `bash scripts/generate-api-sdks.sh`.

## Autenticación

`SistemaDominioCentralApi.LoginSystemAsync`

`POST /api/login{systemMarker}`

- [Iniciar sesión de administrador](/docs/api/system/autenticacion/login)

## Tenants (Empresas)

`SistemaDominioCentralApi.CrearTenantAsync`

`POST /api/tenants`

- [Crear nueva empresa / tenant](/docs/api/system/tenants/store)

## Planes

`SistemaDominioCentralApi.ListarPlanesAsync`

`GET /api/plans`

- [Listar planes disponibles](/docs/api/system/planes/records)

## Revendedores (Resellers)

`SistemaDominioCentralApi.ResellerDetalleAsync`

`POST /api/reseller/detail`

- [Detalle de clientes del revendedor](/docs/api/system/resellers/detail)

`SistemaDominioCentralApi.ResellerLimitesAsync`

`GET /api/reseller/detailsLimitReseller`

- [Consultar límite de clientes contratados](/docs/api/system/resellers/limit-reseller)

`SistemaDominioCentralApi.ResellerBloquearAdministradorAsync`

`POST /api/reseller/lockedAdmin`

- [Bloqueo global de administración](/docs/api/system/resellers/locked-admin)

`SistemaDominioCentralApi.ResellerBloquearTenantAsync`

`POST /api/reseller/lockedTenant`

- [Bloquear o desbloquear un tenant individual](/docs/api/system/resellers/locked-tenant)

## Auto-registro de Tenants

`SistemaDominioCentralApi.AutoregistroConsultarRucAsync`

`GET /api/guest-register/service/ruc/{number}`

- [Consultar datos de RUC en SUNAT](/docs/api/system/auto-registro/check-ruc)

`SistemaDominioCentralApi.AutoregistroDatosInicialesAsync`

`GET /api/guest-register`

- [Obtener configuración de auto-registro](/docs/api/system/auto-registro/init)

`SistemaDominioCentralApi.AutoregistroCrearTenantAsync`

`POST /api/guest-register`

- [Registrar nuevo tenant con autoactivación](/docs/api/system/auto-registro/register)

## Partners de Restaurantes

`SistemaDominioCentralApi.SociosDeRestauranteListarAsync`

`GET /api/restaurant/partner/list`

- [Listar partners de restaurantes](/docs/api/system/partners-restaurantes/list)

`SistemaDominioCentralApi.SociosDeRestauranteBuscarAsync`

`POST /api/restaurant/partner/search`

- [Buscar partners de restaurantes](/docs/api/system/partners-restaurantes/search)

`SistemaDominioCentralApi.SociosDeRestauranteCrearAsync`

`POST /api/restaurant/partner/store`

- [Registrar nuevo partner de restaurante](/docs/api/system/partners-restaurantes/store)

## Notificaciones WhatsApp

`SinDominioFijoCualquierHostWhatsAppNotifyApi.EnviarArchivoMultimediaAsync`

`POST /api/whatsapp-notify/media`

- [Enviar archivo multimedia por WhatsApp](/docs/api/system/whatsapp/media)

`SinDominioFijoCualquierHostWhatsAppNotifyApi.EnviarPdfAsync`

`POST /api/whatsapp-notify/pdf`

- [Enviar comprobante PDF por WhatsApp](/docs/api/system/whatsapp/pdf)

`SinDominioFijoCualquierHostWhatsAppNotifyApi.EnviarTextoAsync`

`POST /api/whatsapp-notify/text`

- [Enviar mensaje de texto por WhatsApp](/docs/api/system/whatsapp/text)

## Búsqueda Pública de Comprobantes

`SinDominioFijoCualquierHostPblicasApi.ConsultaPublicaDeComprobantesAsync`

`POST /api/consultas/search`

- [Buscar y validar comprobante electrónico](/docs/api/system/busqueda-comprobantes/search)

## Servicios Extra y Métricas

`SistemaDominioCentralApi.ConsumoDeApidocsPorClienteAsync`

`GET /api/extra-services/client-usage-apidocs`

- [Consultar métricas de consumo de API por tenant](/docs/api/system/servicios-extra/client-usage)
