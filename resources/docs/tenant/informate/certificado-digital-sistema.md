---
title: Sube tu certificado digital al sistema
sidebar_label: Certificado en el sistema
description: "Dónde se configura el certificado digital (.pfx) en el facturador: pantalla Empresa, tarjeta Certificado. Qué subir, qué contraseña escribir y cuándo no hace falta."
sidebar_position: 6
last_update: 2026-11-04
version: Pro 9 (v9.5)
---

# <i class="ti ti-certificate-2"></i> Sube tu certificado digital al sistema

Para que el sistema firme tus facturas y boletas, necesita tu **certificado digital** en formato **.pfx**. Se sube una sola vez, en la pantalla **Empresa**.

:::warning Solo si compraste el certificado a una certificadora privada
Esta configuración aplica **solo cuando tu certificado digital lo compraste a una certificadora privada**. Si trabajas con un [PSE](/docs/app/informate/tipos-de-conexion), el sistema oculta la tarjeta **Certificado** porque el PSE firma por ti.
:::

:::note Antes de empezar
- Ten el archivo **.pfx** de tu certificado y su **contraseña**. Si tienes un **.cer**, [conviértelo a .pfx](#si-tu-certificado-no-es-pfx) primero.
- Si usas el [certificado gratis de SUNAT](/docs/app/informate/certificado-digital-gratis), **espera 24 horas** desde que lo descargaste antes de emitir comprobantes.
- Si lo compraste a una certificadora privada, primero [regístralo en SUNAT](/docs/app/informate/certificado-digital-sunat). Después de subirlo allí, **espera 24 horas** antes de emitir comprobantes.
:::

---

## <i class="ti ti-map-pin"></i> Dónde se configura

En la pantalla **Empresa**, tarjeta **Certificado**. Entra desde [Configuración de Empresa](/docs/app/configuracion/empresa/datos-de-tu-empresa), o con el acceso rápido **ME**.

La tarjeta **Certificado** está debajo de **Entorno del sistema**. Si usas un PSE, no aparece.

---

## <i class="ti ti-transform"></i> Si tu certificado no es .pfx

Algunas certificadoras entregan el certificado en archivos separados: uno **.cer** y otro **.key**. El sistema solo acepta **.pfx**, así que primero conviértelo:

1. Entra a [Convertir .CER y .KEY a .PFX](https://llama.pe/convertir-cer-y-key-a-pfx), de llama.pe.
2. Sube tu archivo **.cer** y tu archivo **.key**.
3. Elige una **contraseña** para el nuevo archivo y descarga el **.pfx**.

Esa contraseña es la que escribirás en el sistema en el paso siguiente.

:::note Nota
La herramienta usa los dos archivos, el **.cer** y el **.key**. Con el **.cer** solo no se puede generar el **.pfx**. Si no tienes el **.key**, pídelo a tu certificadora.
:::

---

## <i class="ti ti-upload"></i> Sube el certificado

1. En la tarjeta **Certificado**, pulsa **Seleccionar un archivo (.pfx)** y elige tu archivo.
2. Escribe la **Contraseña** del certificado. Usa el ícono del ojo para comprobar lo que escribiste.
3. Pulsa **Aceptar**.

<img class="only-light" src="img/certificado-sistema.png" alt="Tarjeta Certificado con Certificado digital (.pfx) (1), Contraseña (2) y Aceptar (3)">
<img class="only-dark" src="img/certificado-sistema-dark.png" alt="Tarjeta Certificado con Certificado digital (.pfx) (1), Contraseña (2) y Aceptar (3)">

:::tip Consejo
Si el sistema dice que la contraseña es incorrecta, escríbela de nuevo con calma, respetando mayúsculas y minúsculas. Es la que te dio la certificadora, no tu Clave SOL.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**¿Qué diferencia hay entre subirlo a SUNAT y subirlo al sistema?**
En SUNAT registras que tu empresa usa ese certificado. En el sistema lo cargas para que firme tus comprobantes. Los dos pasos son necesarios.

**¿Puedo emitir apenas lo subo?**
Espera 24 horas desde que registraste el certificado en SUNAT.

**¿Qué hago cuando mi certificado vence?**
Compra el nuevo a tu certificadora, regístralo en SUNAT y súbelo otra vez en esta tarjeta.

**No veo la tarjeta Certificado.**
Si trabajas con un PSE, no aparece. Si los campos se ven en gris, tu proveedor del sistema configura la conexión; pídele que cargue el certificado.

---

## <i class="ti ti-arrow-right"></i> Sigue con

- [Registra tu certificado digital en SUNAT](/docs/app/informate/certificado-digital-sunat): el paso previo.
- [Tipos de conexión con SUNAT](/docs/app/informate/tipos-de-conexion): para saber qué necesitas según tu conexión.
- [Primeros pasos](/docs/app/empieza-aqui/primeros-pasos#2-conecta-el-sistema-con-sunat): para pasar a Producción.
