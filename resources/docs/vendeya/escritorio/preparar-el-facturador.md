---
title: Prepara el facturador para Vendeya Escritorio
sidebar_label: 2. Prepara el facturador
sidebar_position: 2
description: "Lo que hace el administrador en el facturador antes de configurar la caja: crear las series dedicadas de boleta, factura y nota de venta, y asignar el PIN a los cajeros."
updated: 2026-11-13
---

# Prepara el facturador

Esto lo hace el **administrador**, en el facturador y con internet, antes de [configurar la máquina](/docs/vendeya/escritorio/configurar-la-maquina).

## 1. Crea las series dedicadas

Cada caja de Vendeya Escritorio lleva su propia numeración. Por eso necesita series **dedicadas**: series que usa solo esa computadora.

1. Abre **Configuración y más → Sucursales & Series**.
2. En la fila del establecimiento de la caja, pulsa **Series**.
3. Arriba a la derecha, activa el interruptor **Dedicado** si está apagado.
4. Abre la pestaña **Dedicado** y pulsa **+ Nuevo**.
5. Completa la fila nueva:
   - **Tipo de documento**: `FACTURA ELECTRÓNICA`, `BOLETA DE VENTA ELECTRÓNICA` o `NOTA DE VENTA`.
   - Número en **Auto**: el facturador propone la siguiente serie libre, por ejemplo **FF06**.
   - Emisión **Dedicado**.
   - **Correlativo**: déjalo como está, salvo que vengas de otro sistema y quieras continuar su numeración.
6. Guarda con el botón ✓. Verás *"Serie registrada con éxito"*.
7. Repite los pasos 4 a 6 para cada tipo de comprobante que vaya a usar la caja.

<img src="img/00-facturador-nueva-serie.png" alt="Ventana Series de la sucursal Barberia en la pestaña Dedicado, con el interruptor Dedicado activo y una fila nueva: FACTURA ELECTRÓNICA, número automático FF06, emisión Dedicado y correlativo 0">

Al terminar, las series nuevas aparecen con la etiqueta **DEDICADO** y el texto **sin grupo**. *Sin grupo* quiere decir que están **libres** para una caja.

<img src="img/01-facturador-series-dedicadas.png" alt="Pestaña Dedicado con las series BB05, FF06 y NV04 sin grupo, y las series BB04 y FF05 en el grupo VendeYa - Caja3 de otra caja">

:::warning No uses Crear grupo
El grupo de la caja lo crea Vendeya Escritorio al configurarse, con el nombre **VendeYa - _nombre de la caja_**. Si agrupas las series a mano, dejan de estar libres y la caja no las verá.
:::

:::info Una serie, una caja
Cada serie dedicada pertenece a una sola caja. Para una segunda caja, crea series nuevas. En el facturador, esas series no aparecen para emitir en línea; las demás series del establecimiento siguen funcionando igual.
:::

Si la caja no tiene serie de **NOTA DE VENTA**, solo podrá emitir boletas y facturas. Para más detalle sobre series, mira [Sucursales y series](/docs/app/configuracion/sucursales-y-series).

## 2. Asigna el PIN a los cajeros

En la caja aparecen los usuarios del establecimiento con perfil **Vendedor** o **Administrador**. Cada uno entra con su **Pin**.

1. Abre **Configuración y más → Usuarios**.
2. Crea el usuario con **Nuevo**, o edita uno existente.
3. En la pestaña **Datos de Usuario**, escribe un **Pin** de 4 dígitos.
4. En **Sucursal**, elige el establecimiento de la caja.
5. Pulsa **Guardar**.

<img src="img/02-facturador-usuario-pin.png" alt="Ventana Nuevo Usuario en la pestaña Datos de Usuario con los campos Nombre, Correo electrónico, Pin, Sucursal, Contraseña y Confirmar Contraseña">

Si el Pin no tiene 4 caracteres, verás *"Debe ingresar pin de 4 dígitos"*. Para el resto de campos, mira [Usuarios y permisos](/docs/app/configuracion/usuarios-y-permisos).

:::tip Si agregas cajeros después
La caja recibe los usuarios al configurarse. Si luego creas o cambias usuarios, actualízalos en la caja con **Descargar datos de la nube** (ver [Menú del engranaje](/docs/vendeya/escritorio/menu-del-engranaje#descargar-datos-de-la-nube)).
:::

---

## Sigue con

- [Configura la máquina](/docs/vendeya/escritorio/configurar-la-maquina): instala y enlaza la computadora con el facturador.
