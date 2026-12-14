---
title: Antes de empezar
description: "Endpoints de la app de mozos / punto de venta de restaurante"
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Restaurante: antes de empezar

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor). El servidor no valida el rol de restaurante del usuario (mozo, cajero, administrador), salvo donde se indica.

Endpoints de la app de mozos / punto de venta de restaurante: carta, mesas y ambientes, comandas (cocina/bar), agrupación de mesas y órdenes de impresión.

- **Mesas:** `status` = `available` (libre) o `notavailable` (ocupada). El pedido vive en `products` de la mesa hasta que se cobra.
- **Comandas:** cada producto enviado a cocina avanza por estados `1` Recibido → `2` En preparación → `3` Por entregar → `4` Entregado.
- **Tiempo real:** cada cambio en mesas, comandas o stock se notifica a las demás pantallas conectadas; no hace falta consultar en bucle.
- **Control de versiones de mesa:** cada mesa abierta tiene un `opening_token`. Envíalo como `expected_opening_token` al guardar la mesa para no pisar cambios hechos desde otro equipo.
