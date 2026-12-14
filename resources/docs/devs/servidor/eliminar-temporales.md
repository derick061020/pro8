---
title: Eliminar archivos temporales en Linux
description: "Liberar espacio y inodes borrando archivos antiguos de /tmp y /var/tmp sin afectar a los servicios que están en uso."
sidebar_position: 10
---

# <i class="ti ti-trash"></i> Eliminar archivos temporales en Linux

Con el tiempo, la generación de PDF, la compresión de XML y los scripts de mantenimiento dejan archivos en las carpetas temporales del sistema. Esta guía los borra de forma segura.

## Cuándo usarla

- El disco está casi lleno (`df -h` muestra un uso cercano al 100 %).
- Aparece *No space left on device* aunque `df -h` muestre espacio libre. En ese caso revise también [Limpieza de inodes](/docs/devs/servidor/limpiar-inodes).

## Antes de empezar

- Acceso SSH como `root` ([Conexión remota](/docs/devs/servidor/conexion-remota)).
- Vea cuánto ocupan las carpetas temporales:

  ```bash
  du -sh /tmp /var/tmp
  ```

## Pasos

Los comandos borran solo **archivos** con más de 10 días sin modificarse. No tocan las carpetas `systemd-private-*`, que usan los servicios en ejecución.

1. Revise qué archivos se van a borrar:

   ```bash
   find /tmp /var/tmp -mindepth 1 -type f -mtime +10 -not -path '*/systemd-private-*' -print
   ```

:::danger Antes del paso 2
Revise la lista del paso 1. Si aparece algo que todavía necesita (por ejemplo, un respaldo que dejó en `/tmp`), muévalo a otra carpeta antes de continuar. Lo borrado no se puede recuperar.
:::

2. Borre esos archivos:

   ```bash
   find /tmp /var/tmp -mindepth 1 -type f -mtime +10 -not -path '*/systemd-private-*' -delete
   ```

3. Borre las carpetas que quedaron vacías:

   ```bash
   find /tmp /var/tmp -mindepth 1 -type d -empty -mtime +10 -not -path '*/systemd-private-*' -delete
   ```

Para usar otra antigüedad, cambie `+10` por el número de días. Por ejemplo, `-mtime +2` borra lo que lleva más de 2 días sin modificarse.

## Cómo verificar

Compare con el tamaño que vio antes de empezar:

```bash
du -sh /tmp /var/tmp
df -h
```

## Si algo sale mal

| Síntoma | Qué hacer |
| --- | --- |
| Casi no se liberó espacio | Lo que ocupa el disco está en otro lugar. Busque las carpetas más grandes con `du -xh / --max-depth=2 \| sort -rh \| head -20`. |
| Un servicio falla después de la limpieza | Reinícielo, por ejemplo: `docker compose restart` en la carpeta del facturador. |
