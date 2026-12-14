---
title: Enviar guía de remisión
description: Envía a SUNAT una guía ya generada.
sidebar_position: 5
sidebar_label: POST /api/dispatches/send
---

# Enviar guía de remisión

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/dispatches/send</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

## Cuerpo

`Content-Type: application/json`

```json
{
  "external_id": "7d462447-e406-4a59-adb3-b3f6bc03cf73"
}
```

## Respuestas

### 200 — Envío

```json
{
  "success": true,
  "message": "La guía ha sido enviada"
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `enviarGuiaASunat`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/tenant/sdk/php#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinApi::enviarGuiaASunat` |
| [JavaScript](/docs/api/tenant/sdk/javascript#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinApi.enviarGuiaASunat` |
| [TypeScript](/docs/api/tenant/sdk/typescript#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinApi.enviarGuiaASunat` |
| [Java](/docs/api/tenant/sdk/java#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinApi.enviarGuiaASunat` |
| [Python](/docs/api/tenant/sdk/python#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinApi.enviar_guia_a_sunat` |
| [C#](/docs/api/tenant/sdk/csharp#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinApi.EnviarGuiaASunatAsync` |
| [Go](/docs/api/tenant/sdk/go#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinAPIService.EnviarGuiaASunat` |
| [Ruby](/docs/api/tenant/sdk/ruby#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinApi.enviar_guia_a_sunat` |
| [Kotlin](/docs/api/tenant/sdk/kotlin#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinApi.enviarGuiaASunat` |
| [Dart](/docs/api/tenant/sdk/dart#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinApi.enviarGuiaASunat` |
| [Swift](/docs/api/tenant/sdk/swift#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinAPI.enviarGuiaASunat` |
<!-- /sdk-clients -->

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/dispatches/send" data-example="enviar_gu_a_a_sunat"></div>
