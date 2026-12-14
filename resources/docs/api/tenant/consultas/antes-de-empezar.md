---
title: Antes de empezar
description: "Consultas a servicios externos"
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Consultas: antes de empezar

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

Consultas a servicios externos: datos de RUC/DNI, tipo de cambio SUNAT, CDR y validez de comprobantes, y la búsqueda pública de comprobantes.

- Para autocompletar clientes y proveedores usa *Consultar RUC o DNI* (`GET /api/service/{tipo}/{numero}`); los servicios *anteriores* se mantienen por compatibilidad.
- Estas consultas dependen de servicios de terceros (SUNAT, RENIEC, proveedores de datos) y pueden demorar o fallar: maneja `success: false` y reintenta.
- *Buscar comprobante (consulta pública)* no requiere token.
