---
title: Registra un trámite
description: "Registra el expediente de un cliente con su tipo de trámite y agrégale etapas con su número de seguimiento, plazo, estado y responsable."
sidebar_position: 2
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-file-plus"></i> Registra un trámite

Cada trámite es un **expediente**: el cliente, el tipo de trámite y la lista de **etapas** por las que va pasando, cada una con su plazo, su estado y su responsable.

:::info Antes de empezar
- Crea tus etapas, estados y tipos de trámite: mira [Prepara tus trámites](/docs/app/rubros/tramite-documentario/prepara-tus-tramites).
- Los responsables son tus [usuarios](/docs/app/configuracion/usuarios-y-permisos).
:::

---

## <i class="ti ti-file-plus"></i> 1. Registra el expediente

Haz clic en **Trámite documentario** en el menú lateral, luego en **Listado de Trámites** y pulsa **Nuevo**:

<img class="only-light" src="img/td-tramite.png" alt="Expediente EXP-2026-014 con el Cliente Distribuidora El Progreso S.A.C. (1), el Tipo de tramite Constitución de empresa (2), el Código de expediente (3), la Fecha y Hora de registro (4), las etapas Caja, Procesos y Validación con su plazo, su Fecha Concluida y su Estado (5), Agregar Etapa (6) y Guardar (7)">
<img class="only-dark" src="img/td-tramite-dark.png" alt="Expediente EXP-2026-014 con el Cliente Distribuidora El Progreso S.A.C. (1), el Tipo de tramite Constitución de empresa (2), el Código de expediente (3), la Fecha y Hora de registro (4), las etapas Caja, Procesos y Validación con su plazo, su Fecha Concluida y su Estado (5), Agregar Etapa (6) y Guardar (7)">

1. **Cliente:** Busca por nombre o documento; por ejemplo, **Distribuidora El Progreso S.A.C.** Con **[+ Nuevo]** registras un cliente.
2. **Tipo de tramite:** Por ejemplo, **Constitución de empresa - S/ 350.00**.
3. **Código de expediente (interno):** Tu número de expediente; por ejemplo, `EXP-2026-014`.
4. **Fecha de registro** y **Hora de registro:** Cuándo recibiste el trámite.
5. **Procesos:** Las etapas del expediente (paso 2). En la columna **Estado** cambias el estado de cada etapa; se guarda al momento.
6. **Agregar Etapa:** Suma una etapa.
7. **Guardar:** Aparece cuando el expediente tiene al menos una etapa. Guarda el expediente con todas sus etapas.

---

## <i class="ti ti-stairs"></i> 2. Agrega una etapa

Pulsa **Agregar Etapa**:

<img class="only-light" src="img/td-etapa.png" alt="Ventana Editar Etapa de SEG-0003 con Número de seguimiento (1), Etapa (2), Fecha cuando se toma la etapa (3), Dias que toma el etapa (4), Fecha de finalizacion (5), Estado de etapa (6), Responsable (7), Observaciones (8) y Calculo por dias Hábiles (9)">
<img class="only-dark" src="img/td-etapa-dark.png" alt="Ventana Editar Etapa de SEG-0003 con Número de seguimiento (1), Etapa (2), Fecha cuando se toma la etapa (3), Dias que toma el etapa (4), Fecha de finalizacion (5), Estado de etapa (6), Responsable (7), Observaciones (8) y Calculo por dias Hábiles (9)">

1. **Número de seguimiento:** El número que le das a esta etapa; por ejemplo, `SEG-0003`.
2. **Etapa:** Por ejemplo, **Validación**. Con **[ + Nuevo]** creas una etapa sin salir de la ventana.
3. **Fecha cuando se toma la etapa:** Cuándo empieza.
4. **Dias que toma el etapa:** El plazo; por ejemplo, `2`.
5. **Fecha de finalizacion:** Se calcula sola con el plazo.
6. **Estado de etapa:** Por ejemplo, **En Calificación**.
7. **Responsable:** El usuario a cargo.
8. **Observaciones:** Por ejemplo, `Falta la firma del gerente`.
9. **Calculo por dias Hábiles:** Marcado, el plazo no cuenta sábados, domingos ni feriados.

Pulsa **Guardar** en la ventana y luego **Guardar** en el expediente: la etapa se guarda recién con el expediente.

:::warning Advertencia
- Aunque desmarques **Calculo por dias Hábiles**, el sistema igual se salta sábados y domingos. Revisa la **Fecha de finalizacion** antes de guardar.
- Los feriados que descuenta son fijos (Año Nuevo, Semana Santa, 1 de mayo, Fiestas Patrias, entre otros); no incluye todos los feriados nacionales ni los del año siguiente.
:::

---

## <i class="ti ti-paperclip"></i> 3. Adjunta documentos a una etapa

Cuando el expediente ya está guardado, en el menú de la etapa (**⋮**) elige **Cargar archivo** y suelta el archivo en **Carga de archivos**. Acepta imágenes, PDF, Word (`.docx`) y Excel (`.xlsx`). El sistema confirma "Se ha cargado exitosamente".

Desde el mismo menú, **Editar/Ver** abre la etapa y **Eliminar** la borra. Ojo: **Eliminar** no pide confirmación.

---

## <i class="ti ti-arrow-right"></i> Qué sigue

Sigue tus expedientes: mira [Sigue tus trámites](/docs/app/rubros/tramite-documentario/sigue-tus-tramites).
