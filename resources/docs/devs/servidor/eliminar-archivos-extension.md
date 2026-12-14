---
title: Eliminar archivos por extensión
description: "Liberar espacio en storage borrando archivos por extensión (PDF, XML sin firmar, logs antiguos), sin tocar los XML firmados ni las constancias de SUNAT."
sidebar_position: 11
---

# <i class="ti ti-file-x"></i> Eliminar archivos por extensión

Cuando los archivos de las empresas en `storage/app/tenancy/tenants/` ocupan demasiado espacio, puede borrar los que el sistema puede volver a generar, filtrando por extensión.

## Cuándo usarla

- El disco está lleno y la mayor parte del espacio está en `storage/app/tenancy/tenants/`.
- Ya tiene un respaldo externo de esos archivos.

## Antes de empezar

- Acceso SSH como `root` ([Conexión remota](/docs/devs/servidor/conexion-remota)).
- Un respaldo de `storage` ([Generar copias de seguridad](/docs/devs/docker/generar-backup)).
- Vea qué carpetas ocupan más espacio:

  ```bash
  du -sh /ruta/facturador/storage/app/tenancy/tenants/* | sort -rh | head -20
  ```

:::danger Nunca borre los XML firmados ni las constancias de SUNAT
Las carpetas `signed/` (XML firmados) y `cdr/` (constancias de recepción de SUNAT) son el respaldo legal de cada comprobante y no se pueden volver a generar. Los comandos de esta guía no las tocan; no los adapte para borrar en ellas.
:::

## Pasos

1. Entre a la carpeta de archivos de las empresas:

   ```bash
   cd /ruta/facturador/storage/app/tenancy/tenants/
   ```

2. Antes de cada borrado, revise qué archivos se van a eliminar cambiando `-delete` por `-print`. Por ejemplo:

   ```bash
   find . -path '*/pdf/*' -name "*.pdf" -type f -print | head -50
   ```

3. Borre los PDF de los comprobantes. El sistema los vuelve a generar cuando alguien abre o descarga el comprobante:

   ```bash
   find . -path '*/pdf/*' -name "*.pdf" -type f -delete
   ```

4. Borre los XML sin firmar:

   ```bash
   find ./*/unsigned/ -name "*.xml" -type f -delete
   ```

5. Borre los logs con más de 30 días:

   ```bash
   find /ruta/facturador/storage/logs/ -name "*.log" -type f -mtime +30 -delete
   ```

## Cómo verificar

1. Compare el espacio con el que vio antes de empezar:

   ```bash
   du -sh /ruta/facturador/storage/app/tenancy/tenants/
   df -h
   ```

2. En el facturador, abra el PDF de un comprobante antiguo: debe generarse de nuevo sin errores.

## Si algo sale mal

| Síntoma | Qué hacer |
| --- | --- |
| Un PDF no se vuelve a generar | Regenere el comprobante: [Regeneración de comprobantes](/docs/devs/configuracion/recreacion-documentos). |
| Borró archivos de `signed/` o `cdr/` | Restáurelos desde el respaldo de inmediato: son el sustento legal de los comprobantes. |
