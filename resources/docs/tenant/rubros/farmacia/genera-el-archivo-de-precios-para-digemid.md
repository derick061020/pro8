---
title: Genera el archivo de precios para DIGEMID
description: "Elige qué medicamentos reportas y descarga el Excel de precios con el código de tu establecimiento, el código de cada medicamento y sus precios por presentación."
sidebar_position: 3
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-file-export"></i> Genera el archivo de precios para DIGEMID

El sistema prepara un Excel con los precios de tus medicamentos en el formato de DIGEMID. Luego lo subes en el sistema de DIGEMID donde reportas tus precios.

:::info Antes de empezar
- Registra el código de tu establecimiento: mira [Activa el giro Farmacia](/docs/app/rubros/farmacia/activa-el-giro-farmacia).
- Enlaza tus medicamentos con el catálogo: mira [Registra tus medicamentos](/docs/app/rubros/farmacia/registra-tus-medicamentos#2-enlazalo-con-el-catalogo-de-digemid).
:::

---

## <i class="ti ti-checkbox"></i> 1. Elige qué medicamentos reportas

En **Farmacia › Productos**, la casilla **Exportable** dice qué medicamentos van en el archivo. Al importar el catálogo, el sistema marca **Si** a los que DIGEMID tiene como activos (**Act**). Desmárcala para no reportar un medicamento.

---

## <i class="ti ti-download"></i> 2. Descarga el archivo

Pulsa **Exportar** y luego **DIGEMID**:

<img class="only-light" src="img/far-exportar.png" alt="Ventana Excel DIGEMID con el aviso Se generará un excel para importarlo en DIGEMID (1) y Procesar (2)">
<img class="only-dark" src="img/far-exportar-dark.png" alt="Ventana Excel DIGEMID con el aviso Se generará un excel para importarlo en DIGEMID (1) y Procesar (2)">

1. **Excel DIGEMID:** "Se generará un excel para importarlo en DIGEMID".
2. Pulsa **Procesar**. Se descarga el archivo **Reporte_Items_Digemid** con la fecha y la hora.

El archivo trae una fila por medicamento exportable:

| CodEstab | CodProd | Precio 1 | Precio 2 |
|---|---|---|---|
| 0045821 | 04312 | 12,00 | 1,50 |
| 0045821 | 05827 | 18,00 | 2,20 |
| 0045821 | 01963 | 32,00 | 4,00 |

- **CodEstab:** El código de tu establecimiento.
- **CodProd:** El código DIGEMID del medicamento.
- **Precio 1**, **Precio 2**…: Un precio por cada presentación del producto, con coma decimal; por ejemplo, la **Caja x 100** y el **Blíster x 10** del Paracetamol.

:::warning Advertencia
- Los precios del archivo salen de las **Presentaciones** del producto, no de su precio de venta. Un medicamento sin presentaciones sale sin precios.
- Si cambias un precio, el archivo no lo toma hasta que vuelvas a importar el catálogo o vuelvas a marcar **Exportable**. Antes de descargar, revisa los precios del archivo.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Al pulsar Procesar sale un error.**
No tienes ningún medicamento **Exportable**. Importa el catálogo de DIGEMID o marca **Exportable** en tus medicamentos.

**El archivo trae un medicamento que ya eliminé.**
El archivo toma los medicamentos enlazados con el catálogo, aunque hayas eliminado o inhabilitado el producto. Antes de eliminar un medicamento, desmarca su casilla **Exportable**.
