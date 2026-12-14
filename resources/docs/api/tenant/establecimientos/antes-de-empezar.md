---
title: Antes de empezar
description: "Sucursales o locales de la empresa."
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Establecimientos: antes de empezar

**Quién puede usarlo:** solo usuarios de tipo administrador (`type = admin`). Con el token de un vendedor responde `403`.

Sucursales o locales de la empresa. Al crear un establecimiento se crea automáticamente **su almacén** (`Almacén - <nombre>`), cuyo id se devuelve en `warehouse_id`. Al editar el nombre, el almacén se renombra.

Los códigos de ubigeo (`department_id`, `province_id`, `district_id`) son los del catálogo de ubigeo INEI usado por SUNAT. Ejemplos: Lima `15` / `1501` / `150101`; Miraflores `15` / `1501` / `150122`; Arequipa `04` / `0401` / `040101`.

Para listar los establecimientos junto con sus series en una sola llamada ver **GET /api/establishments/series** (sección [Series](/docs/api/tenant/series)).
