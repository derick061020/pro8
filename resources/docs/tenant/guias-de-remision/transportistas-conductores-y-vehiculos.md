---
title: Transportistas, conductores y vehículos
description: "Registra una vez a la empresa de transportes que contratas, a tus conductores con su licencia y a tus vehículos con su placa, y elígelos en cada guía de remisión."
sidebar_position: 2
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-steering-wheel"></i> Transportistas, conductores y vehículos

Cada guía de remisión dice quién lleva la mercadería. Registra a estos datos una sola vez y elígelos en cada [guía](/docs/app/guias-de-remision/guia-de-remision-remitente):

| Si llevas la mercadería… | Registra |
|---|---|
| En tu propio vehículo (**Transporte privado**) | Tus **Conductores** y tus **Vehículos**. |
| Con una empresa de transportes (**Transporte público**) | El **Transportista**. |

Las tres pantallas están en el menú **Guías de remisión** y funcionan igual: **Nuevo** registra uno, **Editar** lo corrige, el tacho lo elimina (solo el administrador) y el interruptor de **Estado** lo desactiva para que no salga en las guías. Con **Importar Excel** cargas muchos a la vez: descarga el formato desde la misma ventana, llénalo y súbelo.

:::tip Consejo
Activa **Predeterminado** en el conductor, el vehículo o el transportista que más usas: aparece elegido en cada guía nueva. Si no marcas ninguno, se elige el primero de la lista.
:::

---

## <i class="ti ti-building"></i> 1. Registra un transportista

Haz clic en **Guías de remisión**, luego en **Transportistas**, y pulsa **Nuevo**:

<img class="only-light" src="img/transportista-nuevo.png" alt="Ventana Nuevo transportista con Tipo Doc. Identidad (1), Número con la consulta SUNAT (2), Nombre (3), Dirección fiscal (4), MTC (5) y Guardar (6)">
<img class="only-dark" src="img/transportista-nuevo-dark.png" alt="Ventana Nuevo transportista con Tipo Doc. Identidad (1), Número con la consulta SUNAT (2), Nombre (3), Dirección fiscal (4), MTC (5) y Guardar (6)">

1. **Tipo Doc. Identidad:** Siempre **RUC**: un transportista solo se registra con RUC.
2. **Número:** El RUC de la empresa; por ejemplo, `20601457823`. Pulsa **SUNAT** para traer su nombre y su dirección.
3. **Nombre:** Por ejemplo, `Transportes Rápidos del Sur S.A.C.`
4. **Dirección fiscal:** Obligatoria.
5. **MTC:** El número de registro de la empresa en el Ministerio de Transportes, de hasta 12 letras y números; por ejemplo, `151234567`.
6. **Guardar.**

---

## <i class="ti ti-id"></i> 2. Registra un conductor

Haz clic en **Conductores** y pulsa **Nuevo**:

<img class="only-light" src="img/conductor-nuevo.png" alt="Ventana Nuevo conductor con Tipo Doc. Identidad (1), Número (2), Nombre (3), Licencia (4), Teléfono (5), Predeterminado (6) y Guardar (7)">
<img class="only-dark" src="img/conductor-nuevo-dark.png" alt="Ventana Nuevo conductor con Tipo Doc. Identidad (1), Número (2), Nombre (3), Licencia (4), Teléfono (5), Predeterminado (6) y Guardar (7)">

1. **Tipo Doc. Identidad:** Por ejemplo, **DNI**.
2. **Número:** Por ejemplo, `45872136`. Pulsa **RENIEC** para traer su nombre.
3. **Nombre:** Por ejemplo, `Julio César Huamán Rojas`.
4. **Licencia:** Su licencia de conducir; por ejemplo, `Q45872136`. Si escribes la primera letra, el sistema completa el número del documento. Con **MTC** consultas la licencia y su estado.
5. **Teléfono:** Por ejemplo, `987654321`.
6. **Predeterminado:** Para que salga elegido en cada guía.
7. **Guardar.**

:::warning Advertencia
**Licencia** y **Teléfono** no llevan asterisco, pero son obligatorios: si los dejas vacíos, el conductor no se guarda.
:::

---

## <i class="ti ti-truck"></i> 3. Registra un vehículo

Haz clic en **Vehículos** y pulsa **Nuevo**:

<img class="only-light" src="img/vehiculo-nuevo.png" alt="Ventana Nuevo vehículo con Nro. de Placa (1), Modelo (2), Marca (3), Certificado de habilitación vehicular (4), Predeterminado (5) y Guardar (6)">
<img class="only-dark" src="img/vehiculo-nuevo-dark.png" alt="Ventana Nuevo vehículo con Nro. de Placa (1), Modelo (2), Marca (3), Certificado de habilitación vehicular (4), Predeterminado (5) y Guardar (6)">

1. **Nro. de Placa:** Por ejemplo, `BKX-718`. Con **SUNARP** consultas los datos del vehículo. El sistema le quita el guion y la guarda en mayúsculas: `BKX718`.
2. **Modelo:** Por ejemplo, `NQR`. Obligatorio.
3. **Marca:** Por ejemplo, `Isuzu`. Obligatoria.
4. **Certificado de habilitación vehicular:** Opcional. Si lo tienes, escribe de 10 a 15 letras y números.
5. **Predeterminado:** Para que salga elegido en cada guía.
6. **Guardar.**

---

## <i class="ti ti-map-pins"></i> 4. Direcciones de partida y llegada

Las direcciones se registran desde la misma [guía](/docs/app/guias-de-remision/guia-de-remision-remitente#2-indica-de-donde-a-donde-y-como-viaja), con **[+ Nuevo]**:

- **Punto de partida:** Además de la dirección de tu sucursal, puedes registrar otras, como un almacén. Escribe la **Dirección**, busca el **Ubigeo** escribiendo el distrito y pulsa **Guardar**. Queda disponible para las guías de esa sucursal.
- **Punto de llegada:** Se guarda como una dirección más del cliente, para sus próximas guías.

La dirección puede tener hasta 100 caracteres. El **Código de sucursal** solo se cambia si la dirección es un local anexo registrado en SUNAT; si no, déjalo en `0000`.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Dice "El RUC debe tener 11 dígitos y un prefijo válido".**
Revisa el RUC del transportista: debe empezar en 10, 15, 16, 17 o 20.

**Dice "Ya existe un transportista con este número".**
Ya está registrado. Búscalo en la lista; si está desactivado, actívalo con el interruptor de **Estado**.

**No aparece mi conductor en la guía.**
Revisa que esté activo en **Conductores**.
