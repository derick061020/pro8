---
title: Antes de empezar
description: "Categorías y marcas de productos (category_id y brand_id de los productos)."
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Categorías y marcas: antes de empezar

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

Categorías y marcas de productos (`category_id` y `brand_id` de los productos).

- **Categorías:** el alta se hace con `POST /api/categories` (incluido aquí); listar, ver, editar y eliminar con la API CRUD.
- **Marcas:** CRUD completo en la API CRUD.
- `GET /api/categories-records` y `GET /api/brands-records` (endpoints existentes) devuelven la lista completa sin paginar, con fechas.

La imagen de la categoría no se gestiona por la API.
