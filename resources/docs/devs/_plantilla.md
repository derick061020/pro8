---
title: Verbo + objeto, en minúscula salvo nombres propios (ej. Limpiar la caché de Laravel)
description: "Una o dos frases: qué se logra y en qué caso se usa. Aparece en el buscador y en Google."
sidebar_position: 1
---

<!--
Plantilla para las guías de Devs. Este archivo no se publica (empieza con "_").

Reglas:
- Título en sentence case: "Cambiar la contraseña root en MariaDB", no "Cambiar Contraseña Root en MariaDB".
- Cada comando en su propio bloque ```bash, listo para copiar. Los valores a reemplazar van entre corchetes: [nombre_contenedor_fpm].
- Dentro de Docker, decir siempre en qué contenedor se ejecuta el comando (fpm, mariadb, proxy).
- Si un paso borra, sobrescribe o reinicia algo, va un :::danger antes del paso, no después.
- Las secciones "Cómo verificar" y "Si algo sale mal" son obligatorias cuando la guía cambia el servidor.
- Enlaces internos absolutos: /docs/devs/carpeta/guia.
-->

# Título de la guía

Una frase sobre qué hace esta guía y para quién es.

## Cuándo usarla

- Síntoma o situación 1 (si hay un mensaje de error, cópialo tal cual: *No space left on device*).
- Situación 2.

## Antes de empezar

- Acceso SSH como `root` ([Conexión remota](/docs/devs/servidor/conexion-remota)).
- Respaldo reciente si la guía modifica datos ([Generar copias de seguridad](/docs/devs/docker/generar-backup)).

## Pasos

1. Paso con su comando:

   ```bash
   comando
   ```

:::danger Antes del paso 2
Qué se pierde si se ejecuta mal y cómo comprobarlo antes.
:::

2. Paso siguiente.

## Cómo verificar

Qué comando correr o qué mirar en el facturador para confirmar que funcionó.

## Si algo sale mal

| Síntoma | Qué hacer |
| --- | --- |
| Mensaje o comportamiento | Solución o cómo revertir |
