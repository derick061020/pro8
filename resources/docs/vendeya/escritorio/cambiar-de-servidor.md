---
title: Cambia de servidor o reconecta la máquina
sidebar_label: 9. Cambiar de servidor
sidebar_position: 9
description: "Cómo ver las cajas de Vendeya Escritorio en el facturador, revocar una máquina y liberar sus series, reconectar una máquina desconectada y cambiar de servidor desde la pantalla de bloqueo."
updated: 2026-11-13
---

# Cambia de servidor o reconecta la máquina

## Las cajas en el facturador

El administrador ve todas las cajas en **Configuración y más → Configuraciones Globales → Avanzado → Vendeya Escritorio (Offline)**, pestaña **Máquinas**.

<img src="img/26-facturador-maquinas.png" alt="Pestaña Máquinas de Vendeya Escritorio con las columnas Máquina, Series, Eventos, Enrolada, Estado y Acciones, y las cajas Caja 1 y Caja3 activas con sus series y el botón para revocar">

Cada fila muestra la caja, sus **Series** (por ejemplo *BB05 de 1 a 1*), sus **Eventos** enviados, cuándo se **Enroló** y su **Estado**: **Activa** o **Revocada**.

### Revocar una máquina

Usa **Revocar máquina** si la computadora se dañó, se reemplazó o ya no debe enviar al facturador.

:::danger Antes de revocar
Cierra caja y envía a la nube desde esa máquina. Lo que quede sin enviar solo podrá llegar al facturador si la reconectas.
:::

1. En la fila de la caja, pulsa **Revocar máquina**.
2. Confirma con **Revocar**.

Para que otra caja use esas series, pulsa después **Liberar series para otra máquina** y confirma con **Liberar**.

## Si la máquina fue desconectada

Una caja revocada muestra en la pantalla de bloqueo *"Esta máquina fue desconectada por el administrador."* Puedes **seguir vendiendo**, pero no enviar a la nube hasta reconectarla.

- **Reconectar (conserva las ventas)**: vuelve a **Configurar esta máquina** y la enlaza de nuevo. Las ventas sin enviar se conservan.
- **Salir y conectar desde cero…**: borra los datos de la caja, igual que cambiar de servidor.

## Cambiar de servidor

Úsalo solo para conectar la computadora a **otro facturador**.

:::danger Borra los datos de la caja
Cambiar de servidor borra de esta computadora la identidad de la caja, las ventas, los productos y la sesión. Antes de borrar, Vendeya guarda una copia de seguridad.
:::

1. En la pantalla de bloqueo, elige tu usuario.
2. Debajo de los puntos del PIN, pulsa **Cambiar de servidor…**.
3. Lee el aviso y confirma.

No te deja seguir si queda algo sin enviar: *"Hay N comprobante(s) sin enviar: cierra caja y envíalos a la nube antes de cambiar de servidor"*. Vendeya vuelve a **Configurar esta máquina** para enlazarla con el nuevo facturador.

---

## Sigue con

- [Solución de problemas](/docs/vendeya/escritorio/solucion-de-problemas).
