Para realizar la migración a Pro9, por favor siga los siguientes pasos desde la raíz de su proyecto:

1. Actualice la URL del repositorio remoto:

```bash
git remote set-url origin https://git.buho.la/facturaloperu/facturador/Pro9.git
```

2. Obtenga los últimos cambios del repositorio:

```bash
git fetch
```

3. Descargue e integre la rama principal:

```bash
git pull origin main
```

4. Ejecute las migraciones:

```bash
php artisan migrate
```

5. Ejecute las migraciones de los tenants:

```bash
php artisan tenancy:migrate
```

6. Regenerar la caché de configuración:

```bash
php artisan config:cache
```

7. Limpiar la caché del sistema:

```bash
php artisan cache:clear
```

8. Limpiar todas las optimizaciones:

```bash
php artisan optimize:clear
```

Una vez finalizados estos pasos, valide que el sistema cargue correctamente y que las funcionalidades principales operen con normalidad.

Quedamos atentos a cualquier inconveniente durante el proceso.
