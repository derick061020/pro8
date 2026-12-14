---
title: Servicios Extras
description: "Activa el servicio ApiDocs para consultar RUC, DNI, carné de extranjería, placas y licencias, y revisa cuántas consultas usan tú y tus clientes."
sidebar_position: 13
last_update: 2026-10-30
version: Pro 9 (v9.5)
---

# <i class="ti ti-puzzle"></i> Servicios Extras

Aquí activas servicios adicionales que se contratan aparte. Por ahora hay uno: **ApiDocs**, un servicio de consulta de documentos.

Para entrar, haz clic en **Servicios Extras** en el menú lateral.

---

## <i class="ti ti-id"></i> 1. Qué es ApiDocs

Cuando tú o tus clientes escriben un documento en el sistema, el sistema puede completar solo los datos de esa persona o empresa. Con **ApiDocs** activo, esas consultas se hacen con este servicio, y además se pueden consultar más tipos de documento:

| Documento | Sin ApiDocs | Con ApiDocs |
|---|---|---|
| **RUC** | Sí, con la [consulta de RUC y DNI](/docs/admin/panel-admin/configuracion/integraciones#3-consulta-de-ruc-y-dni) | Sí |
| **DNI** | Sí, con la consulta de RUC y DNI | Sí |
| **Carné de extranjería** | No | Sí |
| **Placa de vehículo** | No | Sí |
| **Licencia de conducir** | No | Sí |

Si alguna vez ApiDocs no responde una consulta de RUC o DNI, el sistema la hace con la consulta normal. Las de carné de extranjería, placa y licencia solo funcionan con ApiDocs.

---

## <i class="ti ti-shopping-cart"></i> 2. Contrata y activa el servicio

<img class="only-light" src="img/servicios-extra-adquirir.png" alt="Pantalla Servicios Extras con el switch Habilitar servicio extra para el sistema apagado (1) y el botón Adquirir servicio (2)">
<img class="only-dark" src="img/servicios-extra-adquirir-dark.png" alt="Pantalla Servicios Extras con el switch Habilitar servicio extra para el sistema apagado (1) y el botón Adquirir servicio (2)">

1. **Habilitar servicio extra para el sistema:** Enciende ApiDocs para tu panel y para todos tus clientes.
2. **Adquirir servicio:** Abre la página donde contratas ApiDocs. Aparece mientras el servicio está apagado.

Primero contrata el servicio con **Adquirir servicio**. Cuando esté contratado, activa el switch.

:::note Nota
Si activas el switch sin haber contratado el servicio, verás **"No cuenta con el servicio de apidocs activo."** y el switch vuelve a apagarse.
:::

---

## <i class="ti ti-chart-bar"></i> 3. Revisa el uso

Con el servicio activo, en lugar del botón **Adquirir servicio** ves cuántas consultas se hicieron.

<img class="only-light" src="img/servicios-extra-uso.png" alt="Servicio ApiDocs activo con Uso mensual (1), Uso diario (2), Días de overflow (3), Uso por administrador (4) y Uso por cliente (5)">
<img class="only-dark" src="img/servicios-extra-uso-dark.png" alt="Servicio ApiDocs activo con Uso mensual (1), Uso diario (2), Días de overflow (3), Uso por administrador (4) y Uso por cliente (5)">

1. **Uso mensual:** Las consultas del mes y el límite de tu plan de ApiDocs; por ejemplo, 551 de 5,000.
2. **Uso diario:** Las consultas de hoy y el límite diario; por ejemplo, 38 de 500.
3. **Días de overflow:** Los días del mes en que se pasó el límite diario, sobre los que permite tu plan; por ejemplo, 0 de 3.
4. **Uso por administrador:** Las consultas hechas desde tu panel.
5. **Uso por cliente:** Cuántas consultas hizo cada cliente en el mes, con su dirección (**Hostname**).

Solo cuentan las consultas que ApiDocs respondió. Si alguien escribe un número inválido y el sistema lo rechaza antes de consultar, no se descuenta.

:::tip Consejo
Revisa **Uso por cliente** a fin de mes. Si un cliente hace muchas consultas, puedes ofrecerle un plan más alto o cobrarle el servicio aparte.
:::
