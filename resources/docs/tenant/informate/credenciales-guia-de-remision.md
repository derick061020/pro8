---
title: Configura tus guías de remisión electrónicas
sidebar_label: Guías de remisión
description: "Antes de emitir tu primera guía de remisión electrónica, saca tus credenciales en SUNAT (Client ID y Client Secret) y guárdalas en el sistema. Paso a paso."
sidebar_position: 3
last_update: 2026-11-04
version: Pro 9 (v9.5)
---

# <i class="ti ti-truck-delivery"></i> Configura tus guías de remisión electrónicas

Para emitir guías de remisión, SUNAT pide una **credencial adicional** a la de tus facturas. Se saca una sola vez, en el portal de SUNAT, y se guarda en el sistema. Después de eso, ya puedes emitir guías sin volver a tocar nada.

Son cuatro datos, que se guardan en la tarjeta **Entorno del sistema** de la pantalla **Empresa**, en el bloque **Credenciales SUNAT (usuario secundario)**:

| Dato | De dónde sale |
|---|---|
| **Usuario secundario SOL** | Tu [usuario secundario SOL](/docs/app/informate/usuario-secundario-sol): tu RUC seguido del usuario |
| **Clave del usuario secundario SOL** | La clave de ese usuario secundario |
| **Client ID** | El **ID** que te da SUNAT en el paso 2 |
| **Client Secret (Clave)** | La **CLAVE** que te da SUNAT en el paso 2 |

:::note Antes de empezar
- Necesitas tu **RUC** y tu **Clave SOL**.
- Si todavía no tienes usuario secundario SOL, créalo primero: [Crea tu usuario secundario SOL](/docs/app/informate/usuario-secundario-sol).
:::

---

## <i class="ti ti-key"></i> 1. Entra a las credenciales de API en SUNAT

1. Ingresa a **SUNAT Operaciones en Línea** con tu RUC, usuario y Clave SOL.
2. En el menú, elige **Empresas** → **Credenciales de API SUNAT** → **Credenciales de API SUNAT** → **Gestión Credenciales de API SUNAT**.

![Menú de SUNAT con el recuadro en Credenciales de API SUNAT y Gestión Credenciales de API SUNAT](img/gre-sunat-menu-api.jpg)

---

## <i class="ti ti-app-window"></i> 2. Registra una aplicación

Una "aplicación" es el permiso que le das al sistema para emitir guías por ti. Se llena una sola vez.

1. Pulsa para **registrar una aplicación nueva**.
2. Completa:
   - **Nombre de su aplicación:** el que quieras; por ejemplo, el nombre de tu empresa.
   - **URL de su aplicación:** la dirección web de tu sistema; por ejemplo, `https://tuempresa.fastura.app`.
3. En la lista de permisos, marca **GRE Emision de Comprobantes** (`/v1/contribuyente/gem`).
4. En **Alcance**, marca **Desktop**.
5. Pulsa **Guardar**.

![Formulario Registre su aplicación con GRE Emision de Comprobantes y Desktop marcados](img/gre-sunat-registro-aplicacion.jpg)

SUNAT crea tu aplicación y te muestra dos datos: **ID** y **CLAVE**.

![Campos ID y CLAVE que genera SUNAT](img/gre-sunat-id-clave.jpg)

:::tip Consejo
Copia el **ID** y la **CLAVE** ahora, sin espacios al inicio ni al final. Los vas a pegar en el sistema en el siguiente paso.
:::

---

## <i class="ti ti-settings"></i> 3. Guarda los datos en el sistema

1. En el sistema, abre la pantalla **Empresa** ([Configuración de Empresa](/docs/app/configuracion/empresa), o con el acceso rápido **ME**).
2. En la tarjeta **Entorno del sistema**, baja hasta **Credenciales SUNAT (usuario secundario)**.
3. Llena los cuatro campos y pulsa **Guardar**:

| N.º | Campo del sistema | Qué escribes |
|---|---|---|
| 1 | **Usuario secundario SOL** | Tu RUC y tu usuario secundario, juntos; por ejemplo, `20601234567ELUSUARIO` |
| 2 | **Clave del usuario secundario SOL** | La clave de tu usuario secundario |
| 3 | **Client ID** | El **ID** de SUNAT |
| 4 | **Client Secret (Clave)** | La **CLAVE** de SUNAT |

<img class="only-light" src="img/gre-credenciales-sistema.png" alt="Tarjeta Entorno del sistema con Usuario secundario SOL (1), Clave del usuario secundario SOL (2), Client ID (3) y Client Secret (4)">
<img class="only-dark" src="img/gre-credenciales-sistema-dark.png" alt="Tarjeta Entorno del sistema con Usuario secundario SOL (1), Clave del usuario secundario SOL (2), Client ID (3) y Client Secret (4)">

:::tip Consejo
Usa el ícono del ojo de cada campo para ver lo que escribiste y comprobar que no quedaron espacios al inicio ni al final.
:::

Listo: ya puedes [generar tus guías de remisión](/docs/app/guias-de-remision/guia-de-remision-remitente).

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**¿Tengo que hacer esto cada vez que emito una guía?**
No. Es una configuración de una sola vez.

**El sistema me rechaza la guía por credenciales. ¿Qué reviso?**
Que el **Usuario secundario SOL** lleve el RUC pegado al usuario (`20601234567ELUSUARIO`), que el usuario secundario tenga asignadas las opciones de guía y que el **Client ID** y el **Client Secret** estén copiados sin espacios.

**Perdí el ID o la CLAVE de SUNAT. ¿Qué hago?**
Vuelve a **Gestión Credenciales de API SUNAT**: ahí aparece tu aplicación con sus datos. Si no puedes verlos, registra una aplicación nueva y usa los nuevos.

**¿Es lo mismo que el Client ID de la consulta integrada de CPE?**
No. Son credenciales distintas, de otra tarjeta de la pantalla Empresa. Aquí usa solo las de **GRE Emision de Comprobantes**.

---

## <i class="ti ti-arrow-right"></i> Sigue con

- [Generar guías de remisión](/docs/app/guias-de-remision/guia-de-remision-remitente): emite tu primera guía.
- [Tipos de conexión con SUNAT](/docs/app/informate/tipos-de-conexion): para saber para qué sirve cada dato de SUNAT.
