---
title: Go
description: Cliente Go vinculado a las secciones de esta API.
sidebar_position: 7
sidebar_label: Go
---

# Go

Cliente generado en `sdks/go`. Módulo `pro9` en `sdks/go`. El tipo de cada sección termina en `APIService`. El host es el server de `Configuration`. El host de esta API es el host del administrador (`system_url`).

Regenerar todos los lenguajes: `bash scripts/generate-api-sdks.sh`.

## Autenticación

`SistemaDominioCentralAPIService.LoginSystem`

`POST /api/login{systemMarker}`

- [Iniciar sesión de administrador](/docs/api/system/autenticacion/login)

## Tenants (Empresas)

`SistemaDominioCentralAPIService.CrearTenant`

`POST /api/tenants`

- [Crear nueva empresa / tenant](/docs/api/system/tenants/store)

## Planes

`SistemaDominioCentralAPIService.ListarPlanes`

`GET /api/plans`

- [Listar planes disponibles](/docs/api/system/planes/records)

## Revendedores (Resellers)

`SistemaDominioCentralAPIService.ResellerDetalle`

`POST /api/reseller/detail`

- [Detalle de clientes del revendedor](/docs/api/system/resellers/detail)

`SistemaDominioCentralAPIService.ResellerLimites`

`GET /api/reseller/detailsLimitReseller`

- [Consultar límite de clientes contratados](/docs/api/system/resellers/limit-reseller)

`SistemaDominioCentralAPIService.ResellerBloquearAdministrador`

`POST /api/reseller/lockedAdmin`

- [Bloqueo global de administración](/docs/api/system/resellers/locked-admin)

`SistemaDominioCentralAPIService.ResellerBloquearTenant`

`POST /api/reseller/lockedTenant`

- [Bloquear o desbloquear un tenant individual](/docs/api/system/resellers/locked-tenant)

## Auto-registro de Tenants

`SistemaDominioCentralAPIService.AutoregistroConsultarRuc`

`GET /api/guest-register/service/ruc/{number}`

- [Consultar datos de RUC en SUNAT](/docs/api/system/auto-registro/check-ruc)

`SistemaDominioCentralAPIService.AutoregistroDatosIniciales`

`GET /api/guest-register`

- [Obtener configuración de auto-registro](/docs/api/system/auto-registro/init)

`SistemaDominioCentralAPIService.AutoregistroCrearTenant`

`POST /api/guest-register`

- [Registrar nuevo tenant con autoactivación](/docs/api/system/auto-registro/register)

## Partners de Restaurantes

`SistemaDominioCentralAPIService.SociosDeRestauranteListar`

`GET /api/restaurant/partner/list`

- [Listar partners de restaurantes](/docs/api/system/partners-restaurantes/list)

`SistemaDominioCentralAPIService.SociosDeRestauranteBuscar`

`POST /api/restaurant/partner/search`

- [Buscar partners de restaurantes](/docs/api/system/partners-restaurantes/search)

`SistemaDominioCentralAPIService.SociosDeRestauranteCrear`

`POST /api/restaurant/partner/store`

- [Registrar nuevo partner de restaurante](/docs/api/system/partners-restaurantes/store)

## Notificaciones WhatsApp

`SinDominioFijoCualquierHostWhatsAppNotifyAPIService.EnviarArchivoMultimedia`

`POST /api/whatsapp-notify/media`

- [Enviar archivo multimedia por WhatsApp](/docs/api/system/whatsapp/media)

`SinDominioFijoCualquierHostWhatsAppNotifyAPIService.EnviarPdf`

`POST /api/whatsapp-notify/pdf`

- [Enviar comprobante PDF por WhatsApp](/docs/api/system/whatsapp/pdf)

`SinDominioFijoCualquierHostWhatsAppNotifyAPIService.EnviarTexto`

`POST /api/whatsapp-notify/text`

- [Enviar mensaje de texto por WhatsApp](/docs/api/system/whatsapp/text)

## Búsqueda Pública de Comprobantes

`SinDominioFijoCualquierHostPblicasAPIService.ConsultaPublicaDeComprobantes`

`POST /api/consultas/search`

- [Buscar y validar comprobante electrónico](/docs/api/system/busqueda-comprobantes/search)

## Servicios Extra y Métricas

`SistemaDominioCentralAPIService.ConsumoDeApidocsPorCliente`

`GET /api/extra-services/client-usage-apidocs`

- [Consultar métricas de consumo de API por tenant](/docs/api/system/servicios-extra/client-usage)
