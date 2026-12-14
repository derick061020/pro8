---
title: TypeScript
description: Cliente TypeScript vinculado a las secciones de esta API.
sidebar_position: 3
sidebar_label: TypeScript
---

# TypeScript

Cliente generado en `sdks/typescript`. Paquete `pro9-api` (`typescript-fetch`) en `sdks/typescript`. El host va en `Configuration.basePath` y el Bearer en `accessToken`. El host de esta API es el host del administrador (`system_url`).

Regenerar todos los lenguajes: `bash scripts/generate-api-sdks.sh`.

## Autenticación

`SistemaDominioCentralApi.loginSystem`

`POST /api/login{systemMarker}`

- [Iniciar sesión de administrador](/docs/api/system/autenticacion/login)

## Tenants (Empresas)

`SistemaDominioCentralApi.crearTenant`

`POST /api/tenants`

- [Crear nueva empresa / tenant](/docs/api/system/tenants/store)

## Planes

`SistemaDominioCentralApi.listarPlanes`

`GET /api/plans`

- [Listar planes disponibles](/docs/api/system/planes/records)

## Revendedores (Resellers)

`SistemaDominioCentralApi.resellerDetalle`

`POST /api/reseller/detail`

- [Detalle de clientes del revendedor](/docs/api/system/resellers/detail)

`SistemaDominioCentralApi.resellerLimites`

`GET /api/reseller/detailsLimitReseller`

- [Consultar límite de clientes contratados](/docs/api/system/resellers/limit-reseller)

`SistemaDominioCentralApi.resellerBloquearAdministrador`

`POST /api/reseller/lockedAdmin`

- [Bloqueo global de administración](/docs/api/system/resellers/locked-admin)

`SistemaDominioCentralApi.resellerBloquearTenant`

`POST /api/reseller/lockedTenant`

- [Bloquear o desbloquear un tenant individual](/docs/api/system/resellers/locked-tenant)

## Auto-registro de Tenants

`SistemaDominioCentralApi.autoregistroConsultarRuc`

`GET /api/guest-register/service/ruc/{number}`

- [Consultar datos de RUC en SUNAT](/docs/api/system/auto-registro/check-ruc)

`SistemaDominioCentralApi.autoregistroDatosIniciales`

`GET /api/guest-register`

- [Obtener configuración de auto-registro](/docs/api/system/auto-registro/init)

`SistemaDominioCentralApi.autoregistroCrearTenant`

`POST /api/guest-register`

- [Registrar nuevo tenant con autoactivación](/docs/api/system/auto-registro/register)

## Partners de Restaurantes

`SistemaDominioCentralApi.sociosDeRestauranteListar`

`GET /api/restaurant/partner/list`

- [Listar partners de restaurantes](/docs/api/system/partners-restaurantes/list)

`SistemaDominioCentralApi.sociosDeRestauranteBuscar`

`POST /api/restaurant/partner/search`

- [Buscar partners de restaurantes](/docs/api/system/partners-restaurantes/search)

`SistemaDominioCentralApi.sociosDeRestauranteCrear`

`POST /api/restaurant/partner/store`

- [Registrar nuevo partner de restaurante](/docs/api/system/partners-restaurantes/store)

## Notificaciones WhatsApp

`SinDominioFijoCualquierHostWhatsAppNotifyApi.enviarArchivoMultimedia`

`POST /api/whatsapp-notify/media`

- [Enviar archivo multimedia por WhatsApp](/docs/api/system/whatsapp/media)

`SinDominioFijoCualquierHostWhatsAppNotifyApi.enviarPdf`

`POST /api/whatsapp-notify/pdf`

- [Enviar comprobante PDF por WhatsApp](/docs/api/system/whatsapp/pdf)

`SinDominioFijoCualquierHostWhatsAppNotifyApi.enviarTexto`

`POST /api/whatsapp-notify/text`

- [Enviar mensaje de texto por WhatsApp](/docs/api/system/whatsapp/text)

## Búsqueda Pública de Comprobantes

`SinDominioFijoCualquierHostPblicasApi.consultaPublicaDeComprobantes`

`POST /api/consultas/search`

- [Buscar y validar comprobante electrónico](/docs/api/system/busqueda-comprobantes/search)

## Servicios Extra y Métricas

`SistemaDominioCentralApi.consumoDeApidocsPorCliente`

`GET /api/extra-services/client-usage-apidocs`

- [Consultar métricas de consumo de API por tenant](/docs/api/system/servicios-extra/client-usage)
