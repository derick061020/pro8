---
title: Prepara tu libro de reclamaciones
description: "Activa tu Libro de Reclamaciones virtual: elige los canales de atención, quién atiende cada reclamo y qué estados avisan al cliente por correo."
sidebar_position: 1
last_update: 2026-11-11
version: Pro 9 (v9.5)
---

# <i class="ti ti-book"></i> Prepara tu libro de reclamaciones

Por el Código de Protección y Defensa del Consumidor (Ley N° 29571), tu negocio debe tener un Libro de Reclamaciones y responder cada queja o reclamo en un plazo máximo de **15 días hábiles**. El sistema te da un libro virtual: tus clientes registran su reclamo en un formulario web y tú lo atiendes desde el menú **Libro de Reclamaciones**.

:::info Antes de empezar
- El menú **Libro de Reclamaciones** aparece si el usuario tiene ese módulo en sus permisos: mira [Usuarios y permisos](/docs/app/configuracion/usuarios-y-permisos#3-elige-sus-permisos). Si no lo ves en la lista, pídele a tu proveedor del sistema que lo active.
- Revisa el logo, la razón social, el RUC y la dirección en [Datos de tu empresa](/docs/app/configuracion/empresa/datos-de-tu-empresa), y la dirección, el teléfono y el correo de cada sucursal en [Sucursales y series](/docs/app/configuracion/sucursales-y-series): salen en la hoja de reclamación.
- Para que se envíen los correos, configura el [Correo](/docs/app/configuracion/empresa/correo) de tu empresa.
:::

---

## <i class="ti ti-building-store"></i> 1. Crea tus canales de atención

El canal es el lugar donde el cliente fue atendido: una sucursal, tu WhatsApp, tu tienda en línea. Haz clic en **Libro de Reclamaciones** en el menú lateral y pulsa **Canales**:

<img class="only-light" src="img/rec-canales.png" alt="Canales de atención con Sincronizar sucursales (1), las Sucursales del sistema (2), los Canales registrados Oficina Principal, Tienda Ate y WhatsApp (3) y Agregar canal manualmente con Nombre, Descripción y Agregar (4)">
<img class="only-dark" src="img/rec-canales-dark.png" alt="Canales de atención con Sincronizar sucursales (1), las Sucursales del sistema (2), los Canales registrados Oficina Principal, Tienda Ate y WhatsApp (3) y Agregar canal manualmente con Nombre, Descripción y Agregar (4)">

1. **Sincronizar sucursales:** Crea un canal por cada sucursal. El sistema confirma, por ejemplo, "2 canal(es) sincronizado(s) correctamente". Vuelve a pulsarlo cuando abras una sucursal nueva.
2. **Sucursales del sistema:** Tus sucursales, con su código.
3. **Canales registrados:** Los canales que verá tu cliente. Los de sucursal muestran su dirección, teléfono y correo. Con el tacho borras un canal; los reclamos que ya lo usaron no cambian.
4. **Agregar canal manualmente:** Escribe el **Nombre**, por ejemplo `WhatsApp`, y una **Descripción**, por ejemplo `987 654 321, de lunes a sábado de 8 a. m. a 6 p. m.`, y pulsa **Agregar**.

Los canales no se pueden editar: si te equivocas, bórralo y créalo de nuevo.

---

## <i class="ti ti-progress-check"></i> 2. Revisa los estados

Cada reclamo pasa por estados. El sistema trae **Registrado** (cuando entra), **Leido**, **Borrador** y **Cerrado** (cuando respondes). Pulsa **Gestionar estados** y haz clic en un estado para abrirlo:

<img class="only-light" src="img/rec-estados.png" alt="Estados del libro de reclamaciones con los estados Registrado, Leido, Borrador y Cerrado y sus etiquetas Notificar cliente, Inicial y Final (1), Registrado abierto con Nombre del estado y Color (2), Responsable por defecto Luis Paredes Soto (3), Notificar al cliente (4), los estados inicial y final (5) y Nuevo estado (6)">
<img class="only-dark" src="img/rec-estados-dark.png" alt="Estados del libro de reclamaciones con los estados Registrado, Leido, Borrador y Cerrado y sus etiquetas Notificar cliente, Inicial y Final (1), Registrado abierto con Nombre del estado y Color (2), Responsable por defecto Luis Paredes Soto (3), Notificar al cliente (4), los estados inicial y final (5) y Nuevo estado (6)">

1. **Etiquetas:** **Inicial** marca el estado con el que entra cada reclamo, **Final** el que lo cierra y **Notificar cliente** los que envían un correo al cliente. Arrastra los estados para ordenarlos.
2. **Nombre del estado** y **Color del estado:** Por ejemplo, cambia `Leido` por `En revisión`.
3. **Responsable por defecto:** Solo en el estado inicial. Es quien recibe cada reclamo nuevo y un correo de aviso; por ejemplo, `Luis Paredes Soto`, tu encargado de atención. Si lo dejas vacío, se asigna al primer usuario del sistema.
4. **Notificar al cliente:** Envía un correo al cliente cuando el reclamo entra en este estado, con la hoja de reclamación en PDF.
5. **Usar como estado inicial (apertura)** y **Usar como estado final (cierre):** Solo puede haber un estado inicial y uno final.
6. **Nuevo estado:** Escribe el nombre, por ejemplo `En espera del cliente`, y pulsa **Nuevo estado**.

Pulsa **Listo** para guardar los cambios del estado. Con **Eliminar** lo borras, si no tiene reclamos.

:::warning Advertencia
Activa **Notificar al cliente** en **Registrado**. La norma pide enviar al cliente una copia de su reclamo, y el sistema trae ese estado sin aviso: así, el cliente no recibe nada al registrar aunque la pantalla le diga "Se envió una copia de su reclamo".
:::

Después de preparar el libro, [ponlo a disposición de tus clientes](/docs/app/libro-de-reclamaciones/ponlo-a-disposicion-de-tus-clientes).
