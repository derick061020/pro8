---
title: Antes de empezar
description: "Propuesta del SIRE de SUNAT"
sidebar_position: 0
sidebar_label: Antes de empezar
---

# SIRE (Registro de Ventas y Compras): antes de empezar

Propuesta del **SIRE** de SUNAT: Registro de Ventas e Ingresos (RVIE, `sale`) y Registro de Compras (RCE, `purchase`).

**Quién puede usarlo:** administradores y usuarios con el nivel de acceso *Resumen de cuentas* (`account_summary`), el mismo que exige el panel en SIRE.

### Paso a paso

1. *Periodos del registro*: elige el periodo (AAAAMM).
2. *Pedir la propuesta (ticket)*: SUNAT genera la propuesta y devuelve un ticket.
3. *Estado del ticket*: repite cada pocos segundos hasta `finished: true`.
4. *Comparar propuesta con el sistema*: revisa `not_in_system`, `total_mismatch` y `only_in_system`.
5. *Aceptar la propuesta de ventas* (solo ventas), cuando la comparación esté conforme.

### Credenciales

Usa las credenciales SUNAT de la empresa (usuario secundario SOL y clave, Client ID y Client Secret de la API SUNAT), las mismas del envío y de las guías: configúralas en *Configuración SUNAT*. El token de SUNAT se reutiliza hasta que vence.

**Errores comunes:** `422` faltan las credenciales SUNAT de la empresa o SUNAT las rechazó; `502` SUNAT respondió con error (su cuerpo va en `sunat_error` y su código en `sunat_code`); `504` no hubo conexión con SUNAT; `403` sin permiso.
