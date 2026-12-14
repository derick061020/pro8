---
title: Requisitos de Vendeya Escritorio
sidebar_label: 1. Requisitos
sidebar_position: 1
description: "Lo que necesitas antes de usar Vendeya Escritorio: Windows 10 u 11, el instalador, una cuenta de administrador, series dedicadas, usuarios con PIN, internet en algunos momentos e impresora."
updated: 2026-11-13
---

# Requisitos de Vendeya Escritorio

Revisa esta lista antes de instalar. Lo que dice **Administrador** lo hace quien administra el facturador; el resto, el cajero.

| Necesitas | Detalle |
|---|---|
| **Computadora** | Windows 10 u 11 de 64 bits. |
| **Instalador** | El archivo `VendeYa Setup <versión>.exe`. Pídelo a quien te brinda el facturador. |
| **Cuenta de administrador** | **Administrador.** Su correo y contraseña del facturador. Solo un administrador puede configurar la máquina. |
| **Series dedicadas** | **Administrador.** Series de boleta, factura y, si la usas, nota de venta, solo para esa caja. Ver [Prepara el facturador](/docs/vendeya/escritorio/preparar-el-facturador). |
| **Usuarios con PIN** | **Administrador.** Cada cajero necesita un **Pin** de 4 dígitos y la **Sucursal** de la caja. |
| **Internet** | Solo para configurar la máquina, descargar datos y enviar el cierre. Para vender no hace falta. Ver [Qué funciona sin internet](/docs/vendeya/escritorio/sin-internet). |
| **Impresora** | Opcional. El ticket sale por la impresora predeterminada de Windows o por **BuhoPrinter**. |

## Instala Vendeya Escritorio

1. Abre `VendeYa Setup <versión>.exe`.
2. Elige la carpeta de instalación o deja la que propone.
3. Al terminar queda el acceso directo **VendeYa** en el escritorio.

:::note Si Windows muestra un aviso
El instalador aún no tiene firma digital, así que Windows SmartScreen puede advertir que el editor es desconocido. Si el archivo te lo dio tu proveedor, continúa con la instalación.
:::

## Visual C++

El instalador ya trae los archivos de Visual C++ que necesita para emitir boletas y facturas. Solo si al vender aparece un error que menciona `VCRUNTIME140.dll`, instala el **Visual C++ Redistributable 2015-2022 (x64)** de Microsoft desde [aka.ms/vs/17/release/vc_redist.x64.exe](https://aka.ms/vs/17/release/vc_redist.x64.exe) y reinicia la computadora.

## Impresora

- Sin configurar nada, el ticket de 80 mm sale por la **impresora predeterminada de Windows**.
- Si usas **BuhoPrinter**, elígela en el menú del engranaje → **Impresora de esta máquina** (ver [Menú del engranaje](/docs/vendeya/escritorio/menu-del-engranaje#impresora-de-esta-maquina)). Para instalar el servicio, sigue [Configura BuhoPrinter para imprimir](/docs/app/configuracion/buhoprinter).

---

## Sigue con

- [Prepara el facturador](/docs/vendeya/escritorio/preparar-el-facturador): crea las series dedicadas y asigna los PIN.
