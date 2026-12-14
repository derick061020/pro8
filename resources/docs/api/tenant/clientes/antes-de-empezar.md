---
title: Antes de empezar
description: "Clientes (customers) y proveedores (suppliers) comparten la misma ficha (persona)."
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Clientes y proveedores: antes de empezar

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

Clientes (`customers`) y proveedores (`suppliers`) comparten la misma ficha (persona). En las URL, `{tipo}` toma `customers` o `suppliers`.

- **Alta recomendada:** `POST /api/persons/create/{tipo}` (con direcciones adicionales). `POST /api/person` es el alta simple heredada.
- **Ubigeo:** `location_id` = `[departamento, provincia, distrito]` (códigos INEI, ver *Ubigeos*).
- Las direcciones adicionales pueden asociarse a un **consignado** (sección [Consignaciones, placas, e-commerce y Vendeya](/docs/api/tenant/consignaciones-ecommerce)).
- Estos endpoints usan el formato heredado: revisa siempre `success` y el formato indicado en cada página.
