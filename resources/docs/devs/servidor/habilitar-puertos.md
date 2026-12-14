---
title: Habilitar puertos en el firewall
description: "Configuración de reglas de firewall en Google Cloud Platform para habilitar puertos de red como MySQL (3306)."
sidebar_position: 6
---

# <i class="ti ti-plug-connected"></i> Habilitar puertos en el firewall

Para permitir conexiones externas a servicios específicos del servidor (como MySQL/MariaDB en el puerto `3306`, PostgreSQL en el `5432` o paneles adicionales), se deben abrir las reglas de entrada correspondientes en el Firewall de Google Cloud Platform (VPC).

---

## Pasos para Crear la Regla de Firewall

1. Ingrese a la consola de Google Cloud y en el menú de navegación diríjase a: **Red de VPC > Firewall** (o busque *Reglas de Firewall* en la barra superior).

![Menú Firewall GCP](img/habilitar_puerto_1.png)

2. En la barra superior, haga clic en **Crear regla de firewall**.

![Crear regla](img/habilitar_puerto_2.png)

3. Configure los campos principales:
   - **Nombre:** Un identificador en minúsculas descriptivo (por ejemplo: `permitir-mysql-3306`).
   - **Prioridad:** `1000` (predeterminada).
   - **Dirección del tráfico:** Entrada (*Ingress*).
   - **Acción en caso de coincidencia:** Permitir (*Allow*).

![Nombre de la regla](img/habilitar_puerto_3.png)

4. Configure los parámetros de red y protocolo:
   - **Destinos (Targets):** *Todas las instancias de la red* (o use etiquetas de red si prefiere apuntar solo a una VM).
   - **Filtro de fuente (Source filter):** Rangos de IPv4.
   - **Rangos de IPv4 de fuente:** Para acceso global `0.0.0.0/0` (o preferiblemente la IP estática de su oficina/hogar para mayor seguridad).
   - **Protocolos y puertos:** Seleccione *Protocolos y puertos especificados*, marque la casilla **TCP** y escriba el puerto (ejemplo: `3306`).

![Protocolos y puertos TCP](img/habilitar_puerto_4.png)

5. Pulse **Crear**. La nueva regla se aplicará inmediatamente en la VPC y su servidor podrá responder en dicho puerto.

![Regla creada](img/habilitar_puerto_5.png)
