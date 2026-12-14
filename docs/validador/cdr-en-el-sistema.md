# Validador de comprobantes: protección con el CDR guardado

Guía para administradores y personal contable. Explica qué cambió en los validadores de comprobantes electrónicos, por qué se hizo y qué verá en pantalla.

---

## 1. El problema que resuelve

Los validadores consultan a SUNAT el estado de cada comprobante (factura, boleta, nota de crédito o nota de débito) y corrigen el estado en el sistema si no coincide.

A veces la consulta de SUNAT responde **"No existe"** para un comprobante que sí fue aceptado. Suele pasar cuando el comprobante se envió hace poco y la consulta todavía no lo refleja, o cuando el servicio de consulta de SUNAT presenta demoras.

Hasta ahora, en ese caso el sistema cambiaba el comprobante a **Registrado** (o a **Rechazado** si ya había vencido el plazo de envío). Eso tenía dos riesgos:

- Un comprobante **aceptado** aparecía como pendiente de envío.
- Si se reenviaba, SUNAT podía responder que ya fue informado, o el comprobante quedaba con un estado que no correspondía a la realidad.

## 2. Qué es el CDR

El **CDR (Constancia de Recepción)** es el archivo que SUNAT, o el OSE, devuelve cuando recibe un comprobante. Es la prueba oficial de que el comprobante fue **aceptado** (o rechazado). El sistema lo guarda automáticamente cada vez que envía un comprobante, y se puede descargar desde el listado de comprobantes con el botón **CDR**.

Dentro del CDR figura, entre otros datos:

| Dato | Ejemplo |
|---|---|
| Comprobante al que responde | F001-10409 |
| Código de respuesta | 0 (aceptado) |
| Mensaje | "La Factura numero F001-10409, ha sido aceptado" |

## 3. Qué hace ahora el sistema

Cuando SUNAT responde **"No existe"**, el sistema hace una verificación adicional antes de cambiar el estado: busca el CDR del comprobante guardado en el sistema y lo revisa.

El comprobante **se deja con su estado actual** solo si se cumplen las tres condiciones:

1. El archivo CDR del comprobante existe en el sistema.
2. El CDR corresponde a ese mismo comprobante (misma serie y número).
3. El CDR indica que el comprobante fue **aceptado**, con o sin observaciones.

Si alguna condición no se cumple (no hay CDR, el CDR es de otro comprobante o el CDR es de rechazo), el sistema sigue el comportamiento anterior:

- Si el comprobante está **dentro del plazo de envío**, pasa a **Registrado** para poder reenviarlo.
- Si el plazo **ya venció**, pasa a **Rechazado**.

Cuando SUNAT responde **Aceptado** o **Anulado**, el estado se actualiza igual que antes; esta verificación no interviene.

## 4. Dónde se aplica

### 4.1 Reportes → Validador de documentos

**Al consultar** el rango de comprobantes, la columna **Estado Sunat** muestra debajo de "NO EXISTE" una de estas notas:

- <span style="color:green">**CDR aceptado en el sistema**</span>: el comprobante tiene su constancia de aceptación guardada. No hace falta reenviarlo.
- <span style="color:red">**Sin CDR aceptado en el sistema**</span>: no hay constancia de aceptación. Al regularizar se cambiará el estado.

**Al regularizar**, los comprobantes con CDR aceptado aparecen en el resultado con el mensaje:

> No existe en Sunat pero el CDR aceptado existe en el sistema - no se cambió el estado

### 4.2 Listado de comprobantes → Validación masiva

Al validar por periodo (mes, rango de meses, fecha o rango de fechas), los comprobantes con CDR aceptado no se cambian a Registrado. El mensaje final indica cuántos se protegieron, por ejemplo:

> Se validaron 120 comprobantes. 3 no existen en Sunat pero tienen CDR aceptado en el sistema, no se cambió su estado

## 5. Qué hacer con un comprobante protegido

Un comprobante que SUNAT reporta como "No existe" y que tiene CDR aceptado **no debe reenviarse**. Se recomienda:

1. Descargar el CDR desde el listado de comprobantes y conservarlo como respaldo.
2. Volver a validar el comprobante pasadas unas horas; normalmente la consulta de SUNAT termina reflejándolo como **Aceptado**.
3. Si después de varios días SUNAT sigue respondiendo "No existe", consultarlo en el portal de SUNAT (Consulta de validez del CPE) y, de ser necesario, comunicarse con soporte con el CDR a la mano.

## 6. Preguntas frecuentes

**¿Cambia algo en la emisión o el envío de comprobantes?**
No. El cambio solo afecta a los validadores.

**¿Qué pasa con los comprobantes rechazados?**
Un CDR de rechazo no cuenta como aceptado, así que esos comprobantes siguen el comportamiento de siempre.

**¿Y si el comprobante no tiene CDR (por ejemplo, boletas enviadas por resumen diario)?**
Se aplica el comportamiento anterior: dentro del plazo pasa a Registrado y, vencido el plazo, a Rechazado.

**¿El sistema modifica o elimina el CDR?**
No. Solo lo lee para verificarlo.
