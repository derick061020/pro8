---
title: Instalar o actualizar el SSL
description: "Instalar o renovar el certificado SSL gratuito de una instalación Docker con el script update-ssl.sh y un registro TXT en el DNS."
sidebar_position: 1
---

# <i class="ti ti-lock"></i> Instalar o actualizar el SSL

Use esta guía si al instalar el facturador eligió no instalar el certificado SSL, o si el certificado está por vencer.

:::info Ten en cuenta
El certificado SSL gratuito dura **90 días**. Antes de que venza, repita estos pasos para renovarlo. Si prefiere que se renueve solo, use el [SSL automático con Cloudflare](/docs/devs/despliegue/seguridad/ssl-cloudflare).
:::

## Pasos

1. Ingrese a su servidor por SSH y cambie al superusuario:

```bash
sudo su
```

2. Descargue y ejecute el script:

```bash
curl https://git.buho.la/-/snippets/81/raw/main/update-ssl.sh -o update-ssl.sh && chmod +x update-ssl.sh && ./update-ssl.sh
```

3. Ingrese el dominio donde instalará el certificado. Si lo deja vacío, el script termina.

![Ingreso del dominio](img/dominio-ssl.png)

4. Ingrese un correo electrónico para registrar el certificado.
5. Agregue en su DNS un registro **TXT** con el nombre **\_acme-challenge.[su dominio]**. El script muestra dos cadenas de texto: agregue ambas como valores de ese registro.

![Registros TXT que muestra el script](img/registro-txt-ssl.png)

:::danger PRECAUCIÓN
No presione Enter hasta que los registros TXT se hayan propagado. Compruébelo en [whatsmydns.net](https://www.whatsmydns.net/): si continúa antes, la validación falla y tendrá que empezar de nuevo.
:::

![Comprobación de los registros TXT en whatsmydns.net](img/dns-ssl.png)

Cuando los registros aparezcan, presione **Enter** para continuar.

6. El script valida el dominio. Si todo está bien, muestra este mensaje:

![Certificado instalado correctamente](img/verificado-ssl.png)

## Cómo verificar

Abra su dominio con `https://` en el navegador: debe aparecer el candado, sin advertencias. Al hacer clic en el candado puede ver la nueva fecha de vencimiento.

## Si algo sale mal

| Síntoma | Qué hacer |
| --- | --- |
| La validación falla | Los registros TXT no se habían propagado. Espere unos minutos, compruébelo en whatsmydns.net y vuelva a ejecutar el script. |
| El navegador sigue mostrando el certificado anterior | Reinicie el proxy: [Errores de los contenedores](/docs/devs/errores-servidor/error-contenedores#el-proxy-se-queda-reiniciando). |
