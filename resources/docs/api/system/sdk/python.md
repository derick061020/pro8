---
title: Python
description: Cliente Python vinculado a las secciones de esta API.
sidebar_position: 5
sidebar_label: Python
---

# Python

Cliente generado en `sdks/python`. Paquete `pro9_api` en `sdks/python`. El host es `host` de `Configuration` y el Bearer, `access_token`. El host de esta API es el host del administrador (`system_url`).

Regenerar todos los lenguajes: `bash scripts/generate-api-sdks.sh`.

## Autenticación

`SistemaDominioCentralApi.login_system`

`POST /api/login{systemMarker}`

- [Iniciar sesión de administrador](/docs/api/system/autenticacion/login)

## Tenants (Empresas)

`SistemaDominioCentralApi.crear_tenant`

`POST /api/tenants`

- [Crear nueva empresa / tenant](/docs/api/system/tenants/store)

## Planes

`SistemaDominioCentralApi.listar_planes`

`GET /api/plans`

- [Listar planes disponibles](/docs/api/system/planes/records)

## Revendedores (Resellers)

`SistemaDominioCentralApi.reseller_detalle`

`POST /api/reseller/detail`

- [Detalle de clientes del revendedor](/docs/api/system/resellers/detail)

`SistemaDominioCentralApi.reseller_limites`

`GET /api/reseller/detailsLimitReseller`

- [Consultar límite de clientes contratados](/docs/api/system/resellers/limit-reseller)

`SistemaDominioCentralApi.reseller_bloquear_administrador`

`POST /api/reseller/lockedAdmin`

- [Bloqueo global de administración](/docs/api/system/resellers/locked-admin)

`SistemaDominioCentralApi.reseller_bloquear_tenant`

`POST /api/reseller/lockedTenant`

- [Bloquear o desbloquear un tenant individual](/docs/api/system/resellers/locked-tenant)

## Auto-registro de Tenants

`SistemaDominioCentralApi.autoregistro_consultar_ruc`

`GET /api/guest-register/service/ruc/{number}`

- [Consultar datos de RUC en SUNAT](/docs/api/system/auto-registro/check-ruc)

`SistemaDominioCentralApi.autoregistro_datos_iniciales`

`GET /api/guest-register`

- [Obtener configuración de auto-registro](/docs/api/system/auto-registro/init)

`SistemaDominioCentralApi.autoregistro_crear_tenant`

`POST /api/guest-register`

- [Registrar nuevo tenant con autoactivación](/docs/api/system/auto-registro/register)

## Partners de Restaurantes

`SistemaDominioCentralApi.socios_de_restaurante_listar`

`GET /api/restaurant/partner/list`

- [Listar partners de restaurantes](/docs/api/system/partners-restaurantes/list)

`SistemaDominioCentralApi.socios_de_restaurante_buscar`

`POST /api/restaurant/partner/search`

- [Buscar partners de restaurantes](/docs/api/system/partners-restaurantes/search)

`SistemaDominioCentralApi.socios_de_restaurante_crear`

`POST /api/restaurant/partner/store`

- [Registrar nuevo partner de restaurante](/docs/api/system/partners-restaurantes/store)

## Notificaciones WhatsApp

`SinDominioFijoCualquierHostWhatsAppNotifyApi.enviar_archivo_multimedia`

`POST /api/whatsapp-notify/media`

- [Enviar archivo multimedia por WhatsApp](/docs/api/system/whatsapp/media)

`SinDominioFijoCualquierHostWhatsAppNotifyApi.enviar_pdf`

`POST /api/whatsapp-notify/pdf`

- [Enviar comprobante PDF por WhatsApp](/docs/api/system/whatsapp/pdf)

`SinDominioFijoCualquierHostWhatsAppNotifyApi.enviar_texto`

`POST /api/whatsapp-notify/text`

- [Enviar mensaje de texto por WhatsApp](/docs/api/system/whatsapp/text)

## Búsqueda Pública de Comprobantes

`SinDominioFijoCualquierHostPblicasApi.consulta_publica_de_comprobantes`

`POST /api/consultas/search`

- [Buscar y validar comprobante electrónico](/docs/api/system/busqueda-comprobantes/search)

## Servicios Extra y Métricas

`SistemaDominioCentralApi.consumo_de_apidocs_por_cliente`

`GET /api/extra-services/client-usage-apidocs`

- [Consultar métricas de consumo de API por tenant](/docs/api/system/servicios-extra/client-usage)
