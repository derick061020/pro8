---
title: Configuración previa de WooCommerce
description: "Ajustes de país, moneda, impuestos y vinculación del API Token del facturador en WooCommerce."
sidebar_position: 2
---

# <i class="ti ti-settings"></i> Configuración previa de WooCommerce

Antes de procesar ventas, se deben ajustar los parámetros tributarios de Perú y enlazar las credenciales API del facturador.

---

## ⚙️ Ajustes Generales de WooCommerce

1. Ingrese a **WooCommerce > Ajustes**.

![Ajustes WooCommerce](img/config_previa_woo_1.jpg)

2. En la pestaña **General**:
   - **País / Provincia:** Seleccione `Perú` y el departamento respectivo (ejemplo: `Lima`).

![País y Provincia](img/config_previa_woo_2.jpg)

   - **Ubicaciones de venta:** Elija *Vender a países específicos* y añada `Perú`.
   - **Activar impuestos:** Marque la casilla *Activar tasas de impuestos y cálculos*.
   - Guarde los cambios al final de la página.

![Activar impuestos](img/config_previa_woo_3.jpg)

---

## ⚙️ Ajustes Avanzados de Compatibilidad

1. Vaya a **WooCommerce > Ajustes > Avanzado > Características**:

![Pestaña Características](img/config_previa_woo_6.jpg)

2. Verifique que esté activa la opción **Almacenamiento de pedidos en tablas personalizadas / Por entradas** (según la versión de WooCommerce) y guarde los cambios.

![Almacenamiento por entradas](img/config_previa_woo_7.jpg)

---

## 📍 Configuración de Zonas de Envío (Cities Shipping Zones)

1. En **WooCommerce > Ajustes > Envío**:
   - En *Región(es) de la zona*, verifique que figure Perú.

![Zonas de envío](img/config_previa_woo_4.jpg)

2. Si los departamentos no cargan automáticamente, desmarque y vuelva a marcar la casilla *Autofill the state in orders based on the selected city* para refrescar el catálogo de ubigeos, y guarde los cambios.

![Autofill ubigeo](img/config_previa_woo_5.jpg)

---

## 🔗 Configuración del Plugin Facturalo Perú API

1. En el menú de administración vaya a **WooCommerce > FacturaloPeru API**.

![Menú Facturalo API](img/config_previa_api_plugin_1.jpg)

2. Complete las credenciales de conexión:
   - **API URL:** URL base del tenant de facturación agregando `/api/` al final, por ejemplo:

     ```text
     https://tuempresa.facturador.com/api/
     ```

   - **API TOKEN:** Token del usuario de la empresa (obtenido en *Configuración > Usuarios > API Token* dentro del facturador).

![Token de usuario](img/config_previa_api_plugin_2.jpg)

   - **Series por defecto:** Configure `F001` para Facturas y `B001` para Boletas.
   - Guarde los cambios.

![Guardar credenciales API](img/config_previa_api_plugin_3.jpg)

3. En la sección **Campo DNI - RUC**:
   - Active la casilla **¿Requiere campo de facturación?** para que el formulario de checkout solicite documento de identidad y tipo de comprobante.

![Campo DNI RUC](img/config_previa_api_plugin_4.jpg)

4. Pulse **Guardar** para finalizar.