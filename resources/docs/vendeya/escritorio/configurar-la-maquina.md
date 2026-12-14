---
title: Configura la máquina
sidebar_label: 3. Configura la máquina
sidebar_position: 3
description: "La primera vez que abres Vendeya Escritorio: ingresar como administrador, poner nombre a la caja, elegir el establecimiento y sus series dedicadas, y qué hacer si no hay series libres."
updated: 2026-11-13
---

# Configura la máquina

La primera vez que abres **VendeYa** aparece **Configurar esta máquina**. Se hace una sola vez por computadora, con internet y con una cuenta de **administrador**.

:::info Antes de empezar
Ten listas las series dedicadas y los usuarios con PIN (ver [Prepara el facturador](/docs/vendeya/escritorio/preparar-el-facturador)).
:::

## 1. Ingresa como administrador

1. En **Servidor**, deja **https://** y escribe la dirección de tu facturador sin `https://`, por ejemplo `tuempresa.tudominio.com`.
2. Escribe el **Correo del administrador** y su **Contraseña**.
3. Pulsa **Continuar**.

<img src="img/03-configurar-ingreso-admin.png" alt="Pantalla Configurar esta máquina, paso Ingresa como administrador, con el servidor https:// midemo.pro9.uio.la, el correo del administrador, la contraseña y el botón Continuar">

Si ves *"Credenciales incorrectas"*, revisa el correo y la contraseña. Si ves *"No se pudo conectar con el tenant"*, revisa la dirección y el internet.

:::warning http:// solo en tu red
El selector también ofrece **http://**. Úsalo solo con un servidor de tu red local: la app te avisa *"Sin https las credenciales viajan sin cifrar: úsalo solo en red local."*
:::

## 2. Define la máquina y sus series

1. En **Nombre de la máquina**, escribe cómo se llamará la caja, por ejemplo **Caja 1**. Lo verás en la pantalla de bloqueo, arriba de la pantalla de ventas y en el reporte de cierre.
2. En **Establecimiento**, elige dónde está la caja.
3. En **Series exclusivas de esta máquina**, marca las series que usará. La nota de venta aparece con el código **80**.
4. Pulsa **Configurar máquina**.

<img src="img/04-configurar-maquina-series.png" alt="Paso Define la máquina y selecciona sus series con el nombre Caja 1, el establecimiento Barberia (0002) y las series FF06 Factura, BB05 Boleta y NV04 marcadas, y el botón Configurar máquina">

Si falta algo, Vendeya te avisa *"Ingresa el nombre de la máquina"* o *"Selecciona al menos una serie"*.

### Si no hay series libres

Si el establecimiento no tiene series dedicadas libres, verás este aviso:

<img src="img/05-configurar-sin-series.png" alt="Aviso No hay series dedicadas libres para este establecimiento, con el botón Volver al inicio de sesión">

1. Crea las series en el facturador (ver [Crea las series dedicadas](/docs/vendeya/escritorio/preparar-el-facturador#1-crea-las-series-dedicadas)).
2. Vuelve a Vendeya y pulsa **← Volver al inicio de sesión**.
3. Pulsa **Continuar**. La lista de series se actualiza.

:::note
Cambiar de establecimiento en la lista no vuelve a consultar las series: tienes que volver al inicio de sesión.
:::

## 3. Espera a que termine

Vendeya muestra **Configurando…** y avanza por estos pasos:

| Paso | Qué hace |
|---|---|
| **Registrando máquina en el tenant…** | Da de alta la caja en el facturador. |
| **Guardando identidad de la máquina…** | Guarda el servidor, la empresa y el establecimiento en la computadora. |
| **Descargando datos del tenant…** | Baja series, usuarios, productos y clientes. |
| **Actualizando datos de la empresa…** | Guarda los datos que van en los comprobantes. |
| **Guardando N serie(s) dedicada(s)…** | Las series que marcaste. |
| **Guardando N usuario(s) con PIN…** | Quienes podrán abrir la caja. |
| **N items guardados** | Los productos, para vender sin internet. |
| **Guardando N cliente(s)…** | Los clientes del facturador. |
| **Sincronizando datos maestros de la app…** | Categorías y configuración de la app. |

Al terminar verás *"Máquina "Caja 1" configurada"* y la pantalla **¿Quién atiende?**

En el facturador, las series de la caja quedan en el grupo **VendeYa - Caja 1**.

:::tip Si un paso falla
Aparece el botón **Reintentar pasos pendientes**. Continúa desde donde se quedó, sin registrar la caja otra vez.
:::

---

## Sigue con

- [Inicia el turno](/docs/vendeya/escritorio/iniciar-el-turno): usuario, PIN y monto de apertura.
