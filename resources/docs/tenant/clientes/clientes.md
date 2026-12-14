---
title: Clientes
description: "Registra a tus clientes uno por uno o todos juntos desde Excel, con su RUC o DNI, dirección, días de crédito, tipo de cliente y vendedor, y expórtalos cuando quieras."
sidebar_position: 1
last_update: 2026-11-12
version: Pro 9 (v9.5)
---

# <i class="ti ti-users"></i> Clientes

Registra a tus clientes una vez y elígelos en cada [boleta o factura](/docs/app/ventas/emitir-boleta-o-factura), [nota de venta](/docs/app/ventas/notas-de-venta) o [cotización](/docs/app/preventa/cotizaciones). Sus datos se llenan solos en el comprobante.

Haz clic en **Clientes** en el menú lateral y luego en **Clientes**.

:::tip Consejo
Para una venta rápida a una persona sin datos, usa el cliente **Clientes - Varios**, que ya viene registrado.
:::

---

## <i class="ti ti-user-plus"></i> 1. Registra un cliente

Pulsa **Nuevo**, o **Crear** junto a **Clientes** en el menú:

<img class="only-light" src="img/cliente-nuevo.png" alt="Ventana Nuevo Cliente con las pestañas Datos Básicos, Dirección, Contacto y Avanzado (1), Tipo Doc. Identidad (2), Número (3), el botón SUNAT (4), Nombre (5) y Guardar (6)">
<img class="only-dark" src="img/cliente-nuevo-dark.png" alt="Ventana Nuevo Cliente con las pestañas Datos Básicos, Dirección, Contacto y Avanzado (1), Tipo Doc. Identidad (2), Número (3), el botón SUNAT (4), Nombre (5) y Guardar (6)">

1. **Pestañas:** Empiezas en **Datos Básicos**. La **Dirección** es obligatoria para las empresas; con DNI o con un RUC que empieza en 10 es opcional. **Contacto** y **Avanzado** son opcionales.
2. **Tipo Doc. Identidad:** **RUC** si le emitirás facturas, **DNI** para una persona, u otro documento.
3. **Número:** El RUC o DNI; por ejemplo, `20605874123`.
4. **SUNAT:** Consulta el RUC y llena el nombre y la dirección por ti. Con DNI, el botón dice **RENIEC** y trae el nombre. Con **Consultar establecimientos** ves los locales anexos de una empresa.
5. **Nombre:** La razón social o el nombre completo; por ejemplo, `Minimarket Los Andes S.A.C.`. Al lado, el **Nombre comercial**.
6. **Guardar:** Registra al cliente. Revisa antes la pestaña **Dirección**.

### La dirección

En la pestaña **Dirección**, elige el **País**, busca el **Ubigeo** escribiendo el distrito y escribe la **Dirección**. Abajo puedes agregar **Teléfono** y **Correo electrónico**: a ese correo le llegan sus comprobantes. Con **+ Agregar dirección** registras otras direcciones, como un local o un almacén.

:::warning Advertencia
Escribe el ubigeo **en MAYÚSCULAS**, por ejemplo `MIRAFLORES`. Si escribes `Miraflores`, la lista dice *"No hay datos que coincidan"*.
:::

En **Contacto** anotas el **Nombre y Apellido** de tu contacto, su **Teléfono**, el **Sitio Web** y **Observaciones**.

---

## <i class="ti ti-adjustments"></i> 2. Completa los datos avanzados

Abre la pestaña **Avanzado**:

<img class="only-light" src="img/cliente-avanzado.png" alt="Pestaña Avanzado del nuevo cliente con Días de crédito (1), Tipo de cliente (2), Código interno (3), Código de barra (4), Vendedor (5) y la Contraseña del Acceso al portal (6)">
<img class="only-dark" src="img/cliente-avanzado-dark.png" alt="Pestaña Avanzado del nuevo cliente con Días de crédito (1), Tipo de cliente (2), Código interno (3), Código de barra (4), Vendedor (5) y la Contraseña del Acceso al portal (6)">

1. **Días de crédito:** El plazo que le das para pagar; por ejemplo, `15`.
2. **Tipo de cliente:** Por ejemplo, **Distribuidor**. Si el tipo tiene un precio asignado, sus ventas usan ese precio. Mira [Tipos de clientes](/docs/app/clientes/tipos-de-clientes). Al lado marca **Es agente de retención** si SUNAT lo designó así: mira [Retención del IGV](/docs/app/ventas/casos-especiales/retencion-del-igv).
3. **Código interno:** Tu propio código; por ejemplo, `CLI-0005`.
4. **Código de barra:** Para imprimir su código o sus etiquetas desde la lista (paso 3).
5. **Vendedor:** El vendedor que atiende a este cliente. Al elegir al cliente en un comprobante, el vendedor se llena solo.
6. **Contraseña:** Para que el cliente entre a su cuenta en tu [Tienda Virtual](/docs/app/tienda-virtual/como-compra-tu-cliente). Escríbela dos veces.

:::note Nota
Si activas **Cada vendedor ve solo sus clientes asignados** en [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada#permisos-de-los-vendedores), cada vendedor ve solo los clientes que tiene asignados.
:::

---

## <i class="ti ti-list-details"></i> 3. Administra tus clientes

<img class="only-light" src="img/cliente-lista.png" alt="Lista de clientes con Exportar (1), Importar (2), Nuevo (3), Ajustar los puntos (4) y el menú de acciones con Ver detalle (5), Editar (6), Cod. Barras y Etiquetas (7), Inhabilitar (8) y Eliminar (9)">
<img class="only-dark" src="img/cliente-lista-dark.png" alt="Lista de clientes con Exportar (1), Importar (2), Nuevo (3), Ajustar los puntos (4) y el menú de acciones con Ver detalle (5), Editar (6), Cod. Barras y Etiquetas (7), Inhabilitar (8) y Eliminar (9)">

1. **Exportar:** Descarga tus clientes en Excel: **Todos**, los registrados **Por mes** o **Entre meses**, o los de un **Vendedor**. Elige y pulsa **Procesar**.
2. **Importar:** Registra muchos clientes a la vez (paso 4).
3. **Nuevo:** Registra otro cliente.
4. **Puntos acumulados:** Los puntos del cliente. Con **Ajustar** los corriges a mano. Mira [Puntos por compras](/docs/app/ventas/casos-especiales/acumular-puntos-por-compras-y-canje).
5. **Ver detalle:** Muestra sus datos. También lo abres haciendo clic en su nombre.
6. **Editar:** Corrige sus datos.
7. **Cod. Barras** y **Etiquetas:** Descargan su código de barras o imprimen etiquetas. Necesitan el **Código de barra** de la pestaña **Avanzado**.
8. **Inhabilitar:** Lo marca como inactivo, sin borrar sus datos ni sus ventas. Lo reactivas con **Habilitar**.
9. **Eliminar:** Lo borra. Solo lo ve el administrador.

Con **Mostrar filtros** buscas por nombre, número, código de barras o tipo de documento, y con **Mostrar columnas** agregas otras columnas a la lista. **Clientes - Varios** no se puede inhabilitar ni eliminar.

---

## <i class="ti ti-file-spreadsheet"></i> 4. Importa clientes desde Excel

1. Pulsa **Importar** y luego **Descargar formato**.
2. Llena una fila por cliente:

| Columna | Qué escribir |
|---|---|
| **Código documento de identidad** | `6` para RUC, `1` para DNI, `4` para carné de extranjería, `7` para pasaporte. |
| **Código Interno** | Opcional. |
| **Número de documento** | El RUC o DNI; por ejemplo, `20605874123`. |
| **Nombre/Razón Social** | Por ejemplo, `Minimarket Los Andes S.A.C.`. |
| **Nombre Comercial** | Opcional. |
| **Código del País** | `PE` para Perú. |
| **Código de Ubigeo** | Los 6 dígitos del distrito; por ejemplo, `150122` para Miraflores (Lima). |
| **Dirección**, **Correo electrónico**, **Teléfono** | Sus datos de contacto. |
| **Tipo Cliente** | Opcional. El nombre de un [tipo de cliente](/docs/app/clientes/tipos-de-clientes) que ya exista; por ejemplo, `Distribuidor`. |

3. Pulsa **Seleccione un archivo (xlsx)**, elige tu Excel y pulsa **Procesar**.

:::tip Consejo
¿No sabes el código de ubigeo? Búscalo en la pestaña **Dirección** de cualquier cliente: aparece entre paréntesis junto al distrito, como `MIRAFLORES (150122)`.
:::

---

## <i class="ti ti-user-check"></i> Cliente por defecto

Si casi siempre vendes al mismo cliente, haz que se llene solo en cada comprobante nuevo:

1. Haz clic en **Configuración y más** y luego en **Sucursales & Series**.
2. Pulsa **Editar** en tu sucursal.
3. En **Cliente por defecto**, busca y elige al cliente; por ejemplo, **Clientes - Varios**.
4. Guarda.

Desde entonces, al abrir una [boleta o factura nueva](/docs/app/ventas/emitir-boleta-o-factura), ese cliente ya aparece elegido. Puedes cambiarlo en cada venta.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**El botón SUNAT no trae los datos.**
Revisa que el RUC tenga 11 dígitos o el DNI 8. Si aun así no responde, escribe los datos a mano.

**Al guardar dice "Falta registrar la dirección principal" o "Falta registrar el ubigeo en la Dirección principal".**
Abre la pestaña **Dirección** y llena la **Dirección** y el **Ubigeo**. Para una empresa son obligatorios.

**No encuentro a un cliente al vender.**
Escribe su nombre o número en el campo **Cliente**. Si no aparece, no está registrado o está inhabilitado. Puedes registrarlo ahí mismo con el ícono de la persona con **+**.
