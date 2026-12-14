---
title: Antes de empezar
description: "Productos del catálogo (mantenimiento, punto de venta, imágenes, precios y stock)."
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Productos: antes de empezar

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

Productos del catálogo (mantenimiento, punto de venta, imágenes, precios y stock).

- **Crear y editar:** `POST /api/items/save` con `multipart/form-data` (permite adjuntar la imagen en `file`). Sin `id` crea; con `id` edita.
- **Listados:** `items/records` (mantenimiento), `items/records-sale` y `items/records-scroll` (venta, con precios por presentación y filtros de stock).
- **Precios:** cada presentación (`item_unit_types`) tiene precios por etiqueta (`price-labels/active`).
- Categorías y marcas: sección [Categorías y marcas](/docs/api/tenant/categorias-marcas).
