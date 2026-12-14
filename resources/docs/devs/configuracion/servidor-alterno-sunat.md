---
title: Servidor alterno de SUNAT
description: "Configuración del servidor secundario de contingencia de SUNAT para emisión y recepción de comprobantes."
sidebar_position: 5
---

# <i class="ti ti-server-2"></i> Servidor alterno de SUNAT

SUNAT dispone de endpoints alternos (*contingencia*) para la recepción de facturas, boletas y notas de crédito/débito cuando el servicio principal presenta saturación o intermitencias.

---

## 📌 Casos de Uso Recomendados

- Rechazos masivos de comprobantes por intermitencias del Web Service principal de SUNAT.
- Avisos de *"El procesamiento del comprobante aún no ha terminado"* en resúmenes diarios.
- Lentitud en la respuesta o timeouts durante el timbrado del comprobante.

---

## ⚙️ Pasos de Configuración

1. Ingrese a la plataforma con credenciales de Administrador.
2. Diríjase a **Configuración > Avanzado**.
3. Active la casilla: **Envío de comprobantes a servidor alterno de SUNAT = SÍ**.

![Servidor Alterno SUNAT](img/servidor_alterno_sunat.png)

4. Opcionalmente, puede forzar la variable en el archivo `.env`:

   ```ini
   SUNAT_ALTERNATE_SERVER=true
   ```

5. Limpie la caché de Laravel (`php artisan config:cache`).
