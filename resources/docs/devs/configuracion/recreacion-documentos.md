---
title: Regeneración de comprobantes
description: "Flujo para regenerar XML y PDF de facturas, boletas y notas con el permiso Recrear documentos del usuario."
sidebar_position: 10
---

# <i class="ti ti-reload"></i> Regeneración de comprobantes

La funcionalidad de regeneración permite volver a construir y firmar digitalmente el XML y PDF de facturas, boletas y notas de crédito/débito directamente desde la interfaz del facturador.

---

## 📌 Casos de Uso Frecuentes

- Comprobantes emitidos con fecha vencida o fuera del plazo legal de SUNAT.
- Documentos generados por error en modo *Demo* que debieron crearse en modo *Producción*.
- Documentos firmados con un certificado digital caducado o revocado.
- Errores en datos del cliente o corrección de tipo de documento de identidad en la base de datos.

---

## 🛠️ Procedimiento de Activación y Regeneración

1. Active el permiso **Recrear documentos** en el usuario que hará la corrección: en el módulo **Usuarios**, edite el usuario y marque la casilla **Recrear documentos**.

   > Antes este botón se activaba con la variable `RECREATE_DOCUMENT` del `.env`. Hoy esa variable solo afecta al módulo de suscripciones; en el listado de comprobantes manda el permiso del usuario.

2. Si requiere corregir algún valor previo (ej. fecha de emisión, dirección, RUC del receptor), conéctese a la base de datos del tenant respectivo y actualice el registro en la tabla `documents`.

3. Ingrese a la plataforma web con ese usuario, diríjase al listado de comprobantes y ubique el documento afectado.

4. En la columna de **Acciones** visualizará el botón **Volver a recrear** (*Recrear*). Haga clic sobre él.

5. El sistema regenerará el archivo XML con la nueva firma digital y reconstruirá el comprobante PDF.

6. **Inmediatamente finalizada la corrección**, desmarque el permiso **Recrear documentos** del usuario para evitar regeneraciones accidentales.
