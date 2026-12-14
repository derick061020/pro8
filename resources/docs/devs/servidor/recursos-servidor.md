---
title: Aumentar los recursos del servidor
description: "Aumento de CPU y memoria RAM modificando el tipo de instancia en AWS EC2 y Google Cloud Platform."
sidebar_position: 7
---

# <i class="ti ti-cpu"></i> Aumentar los recursos del servidor

Cuando la carga de empresas, usuarios concurrentes o tareas de facturación masiva satura la máquina virtual, se deben ampliar los recursos de hardware (vCPU y memoria RAM) desde el panel del proveedor de infraestructura en la nube.

---

## ☁️ Amazon Web Services (AWS EC2)

1. Inicie sesión en la consola de AWS y diríjase a **EC2 > Instances**.

![Listado de instancias AWS](img/recursos_servidor_1.png)

2. Seleccione la instancia correspondiente a su servidor.
3. Detenga la instancia antes de editar (el cambio de tipo de instancia requiere que esté detenida):
   - **Instance State > Stop Instance**.

![Detener instancia AWS](img/recursos_servidor_2.png)

4. Una vez detenida, vaya a: **Actions > Instance Settings > Change Instance Type**.

![Cambiar tipo de instancia](img/recursos_servidor_3.png)

5. Seleccione el nuevo tipo de instancia deseado (por ejemplo, escalar de `t3.small` a `t3.medium` o `t3.large`).

![Seleccionar tamaño](img/recursos_servidor_4.png)

6. Pulse **Apply**.
7. Inicie nuevamente la instancia (**Instance State > Start Instance**).

![Iniciar instancia](img/recursos_servidor_5.png)

---

## ☁️ Google Cloud Platform (Compute Engine)

1. En la consola de GCP, diríjase a **Compute Engine > Instancias de VM**.

![Instancias VM GCP](img/recursos_servidor_6.png)

2. Ubique la instancia del facturador y pulse **Detener**.

![Detener VM GCP](img/recursos_servidor_7.png)

3. Una vez detenida, haga clic sobre el nombre de la instancia y pulse el botón **Editar** en la barra superior.

![Editar VM GCP](img/recursos_servidor_8.png)

4. En la sección **Configuración de máquina**, seleccione la serie (ej. E2) y el tipo de máquina con mayor memoria o núcleos (ej. `e2-standard-2` o `e2-standard-4`).

![Configuración de máquina](img/recursos_servidor_9.png)

5. Desplácese al final y haga clic en **Guardar**.

![Guardar cambios GCP](img/recursos_servidor_10.png)

6. Pulse **Iniciar / Reanudar** en la barra superior para encender la máquina con sus nuevos recursos asignados.

![Reanudar VM](img/recursos_servidor_11.png)
