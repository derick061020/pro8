#!/bin/bash
#==========================================================================================
# upgrade-script.sh (v2)
# Actualiza las imágenes PHP a 8.2.35 (CVE-2026-109618 / CVE-2026-109619),
# recrea solo los servicios PHP y reinstala dependencias.
#  - Respaldo de BD OPCIONAL (pregunta), con validación de espacio
#  - Valida que el .env tenga REDIS_PASSWORD si el compose exige clave
#  - Valida espacio en / antes de descargar imágenes
#
# Uso (desde la carpeta del proyecto):
#   ./upgrade-script.sh [--yes] [--no-backup]
#==========================================================================================
set -u

IMG_FPM="buhola/php-fpm:8.2.35"
IMG_SUP="buhola/supervisor-php:8.2.35"
IMG_SCHED="buhola/scheduling:8.2.35"
PHP_OK="8.2.35"
ASSUME_YES=0; NO_BACKUP=0
for arg in "$@"; do
    case "$arg" in
        --yes) ASSUME_YES=1 ;;
        --no-backup) NO_BACKUP=1 ;;
        -h|--help) sed -n '2,12p' "$0"; exit 0 ;;
        *) echo "Opción desconocida: $arg"; exit 1 ;;
    esac
done

ok()   { echo "✔️  $*"; }
warn() { echo "⚠️  $*"; }
die()  { echo "❌ ERROR: $*" >&2; exit 1; }

check_disk_root() {
    local FREE
    FREE=$(df -Pm / | awk 'NR==2{print $4}')
    [ "${FREE:-0}" -ge 10240 ] || die "Solo hay ${FREE:-0} MB libres en /. Se requieren 10240 MB."
    ok "Espacio en / OK: ${FREE} MB libres"
}

backup_db() { # $1 = contenedor MariaDB, $2 = carpeta base
    local CT="$1" BASE="$2" DIR FILE RAW_MB NEED_MB FREE_MB
    DIR="$BASE/$(date +%F-%H%M)"
    FILE="$DIR/todas-las-bd.sql.gz"
    mkdir -p "$DIR" || { warn "No pude crear $DIR"; return 1; }

    RAW_MB=$(docker exec "$CT" sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" -N -e "SELECT IFNULL(ROUND(SUM(data_length+index_length)/1048576),0) FROM information_schema.tables"' 2>/dev/null | tr -dc '0-9')
    if [ -z "$RAW_MB" ]; then
        RAW_MB=10240
        warn "No pude medir la BD; se estima 10 GB para validar el espacio"
    fi
    NEED_MB=$(( RAW_MB + 2048 ))
    FREE_MB=$(df -Pm "$DIR" | awk 'NR==2{print $4}')
    echo "   Espacio: BD ≈ ${RAW_MB} MB | se necesitan ≈ ${NEED_MB} MB | libres ${FREE_MB} MB en $BASE"
    if [ "${FREE_MB:-0}" -lt "$NEED_MB" ]; then
        rmdir "$DIR" 2>/dev/null
        warn "Espacio insuficiente para el respaldo"
        return 2
    fi

    echo "RUN: Respaldando todas las bases en $FILE ..."
    if docker exec "$CT" sh -c 'exec mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" --all-databases --single-transaction --routines --events --triggers 2>/dev/null' \
            | gzip > "$FILE" \
       && gzip -t "$FILE" \
       && zcat "$FILE" | tail -1 | grep -q 'Dump completed'; then
        ok "Respaldo verificado: $FILE ($(du -h "$FILE" | cut -f1))"
        return 0
    fi
    rm -f "$FILE"
    warn "Falló el respaldo o el dump está incompleto"
    return 1
}

#==========================================================================================
# 0. VALIDACIONES Y DETECCIÓN DE SERVICIOS
#==========================================================================================
[ -f docker-compose.yml ] || die "No hay docker-compose.yml en $(pwd)"
docker compose version >/dev/null 2>&1 || die "Se necesita docker compose v2"

role_svc() { docker compose config --services 2>/dev/null | grep -E "^($1)([_-]?[0-9]+)?$" | head -1; }
svc_image() {
    awk -v s="    $1:" '
        $0==s {i=1; next}
        i && /^[^ ]/ {i=0}
        i && /^    [^ ]/ {i=0}
        i && /^        image:/ {sub(/^        image: */,""); print; exit}' docker-compose.yml
}
set_image() {
    awk -v s="    $2:" -v img="$3" '
        $0==s {i=1; print; next}
        i && /^[^ ]/ {i=0}
        i && /^    [^ ]/ {i=0}
        i && /^        image:/ {print "        image: " img; i=0; next}
        {print}' "$1" > "$1.tmp" && mv "$1.tmp" "$1"
}

SVC_FPM=$(role_svc "fpm|php-fpm")
SVC_SUP=$(role_svc "supervisor|supervisord")
SVC_SCHED=$(role_svc "scheduling|scheduler")
SVC_MARIA=$(role_svc "mariadb|mysql")
SVC_NGINX=$(role_svc "nginx")
[ -n "$SVC_FPM" ] && [ -n "$SVC_MARIA" ] || die "No encontré fpm o mariadb en docker-compose.yml"
DOM=$(grep -m1 '^APP_URL_BASE=' .env 2>/dev/null | cut -d= -f2- | tr -d '\r')
[ -n "$DOM" ] || die "No encontré APP_URL_BASE en .env"
NOMBRE=$(echo "$DOM" | tr '.' '_')
echo "Servicios: fpm=$SVC_FPM  supervisor=${SVC_SUP:-no}  scheduling=${SVC_SCHED:-no}  mariadb=$SVC_MARIA"

check_disk_root

#==========================================================================================
# 1. CONTRASEÑA ROOT DE BD Y CONEXIÓN
#==========================================================================================
read -s -p "Contraseña root de la base de datos: " PASS; echo
docker compose exec -T -e MYSQL_PWD="$PASS" "$SVC_MARIA" mysqladmin -uroot ping >/dev/null 2>&1 \
    || die "La contraseña no funciona o MariaDB no responde. No se modificó nada."
ok "Conexión a MariaDB verificada"

#==========================================================================================
# 2. RESPALDO OPCIONAL
#==========================================================================================
BACKUP_WANTED=0
if [ "$NO_BACKUP" = 0 ]; then
    if [ "$ASSUME_YES" = 1 ]; then
        BACKUP_WANTED=1
    else
        read -r -p "¿Respaldar TODAS las bases antes de continuar? [S/n]: " R
        [[ "$R" =~ ^[nN]$ ]] || BACKUP_WANTED=1
    fi
fi

if [ "$BACKUP_WANTED" = 1 ]; then
    CT_MARIA=$(docker compose ps -q "$SVC_MARIA" 2>/dev/null | head -1)
    RC=1
    [ -n "$CT_MARIA" ] && { backup_db "$CT_MARIA" "/root/backups/upgrade-$NOMBRE"; RC=$?; }
    if [ "$RC" -ne 0 ]; then
        if [ "$ASSUME_YES" = 1 ]; then
            die "No hay respaldo y se usó --yes: abortado. Libera espacio o usa --no-backup"
        fi
        read -r -p "No hay respaldo. Escribe SIN-RESPALDO para continuar bajo tu responsabilidad: " X
        [ "$X" = "SIN-RESPALDO" ] || die "Cancelado"
    fi
fi

#==========================================================================================
# 3. DESCARGAR IMÁGENES Y VERIFICAR PHP (antes de cambiar el compose)
#==========================================================================================
for pair in "$SVC_FPM|$IMG_FPM" "$SVC_SUP|$IMG_SUP" "$SVC_SCHED|$IMG_SCHED"; do
    svc=${pair%%|*}; img=${pair#*|}
    [ -n "$svc" ] || continue
    echo "RUN: Descargando $img ..."
    docker pull "$img" >/dev/null || die "No pude descargar $img. No se modificó nada."
    v=$(docker run --rm --entrypoint php "$img" -r 'echo PHP_VERSION;' 2>/dev/null)
    [ "$v" = "$PHP_OK" ] || die "$img trae PHP '${v:-desconocido}', se esperaba $PHP_OK. No se modificó nada."
    ok "$img -> PHP $v"
done

#==========================================================================================
# 4. ACTUALIZAR docker-compose.yml (con respaldo y validación)
#==========================================================================================
BACKUP="docker-compose.yml.bak-$(date +%F-%H%M)"
cp docker-compose.yml "$BACKUP"
cp docker-compose.yml docker-compose.yml.new
for pair in "$SVC_FPM|$IMG_FPM" "$SVC_SUP|$IMG_SUP" "$SVC_SCHED|$IMG_SCHED"; do
    svc=${pair%%|*}; img=${pair#*|}
    [ -n "$svc" ] && set_image docker-compose.yml.new "$svc" "$img"
done
docker compose -f docker-compose.yml.new config -q 2>/dev/null \
    || die "El compose generado no es válido. No se tocó docker-compose.yml"
mv docker-compose.yml.new docker-compose.yml
ok "docker-compose.yml actualizado (respaldo: $BACKUP)"

#==========================================================================================
# 5. VALIDAR REDIS: si el compose exige clave, el .env debe tenerla
#==========================================================================================
if grep -qF -- '--requirepass' docker-compose.yml; then
    RPASS=$(grep -E '^REDIS_PASSWORD=' .env | tail -1 | cut -d= -f2- | tr -d '\r')
    if [ -z "$RPASS" ] || [ "$RPASS" = "null" ]; then
        die "El compose exige clave de Redis pero .env no tiene REDIS_PASSWORD válida. Rollback: cp $BACKUP docker-compose.yml"
    fi
    [ "$(grep -c '^REDIS_PASSWORD=' .env)" = 1 ] || warn ".env tiene más de una línea REDIS_PASSWORD; se usará la última"
    ok "Redis: clave presente en .env"
fi

#==========================================================================================
# 6. RECREAR SOLO LOS SERVICIOS PHP (MariaDB y nginx no se bajan)
#==========================================================================================
SVCS=("$SVC_FPM")
[ -n "$SVC_SUP" ] && SVCS+=("$SVC_SUP")
[ -n "$SVC_SCHED" ] && SVCS+=("$SVC_SCHED")
echo "RUN: Recreando: ${SVCS[*]}"
docker compose up -d --force-recreate "${SVCS[@]}" \
    || die "Falló la recreación. Rollback: cp $BACKUP docker-compose.yml && docker compose up -d --force-recreate ${SVCS[*]}"

[ -n "$SVC_NGINX" ] && docker compose restart "$SVC_NGINX" >/dev/null && ok "nginx reiniciado"

echo "RUN: Esperando PHP-FPM..."
for i in $(seq 1 30); do
    docker compose exec -T "$SVC_FPM" php -v >/dev/null 2>&1 && break
    sleep 2
done

#==========================================================================================
# 7. DEPENDENCIAS Y PERMISOS
#==========================================================================================
echo "RUN: Reinstalando dependencias PHP..."
docker compose exec -T "$SVC_FPM" rm -rf vendor
docker compose exec -T "$SVC_FPM" composer install --ignore-platform-reqs || die "composer install falló"

echo "RUN: Actualizando permisos..."
docker compose exec -T "$SVC_FPM" bash -c '
    mkdir -p bootstrap/cache storage/framework/{cache,sessions,testing,views} &&
    chown -R www-data:www-data storage bootstrap/cache &&
    chmod -R 775 storage bootstrap/cache &&
    composer dump-autoload
' || warn "Falló algún paso de permisos; revisa el log"

#==========================================================================================
# 8. USUARIOS TENANCY (destructivo: solo si hay respaldo o el usuario lo aceptó)
#==========================================================================================
echo "RUN: Borrando usuarios tenancy..."
SQL_FILE=$(mktemp)
cat > "$SQL_FILE" <<'EOF'
USE mysql;

DELIMITER $$
CREATE PROCEDURE drop_tenancy_users()
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE username VARCHAR(100);
    DECLARE userhost VARCHAR(100);
    DECLARE cur CURSOR FOR
        SELECT User, Host FROM mysql.user WHERE User LIKE 'tenancy_%';
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    OPEN cur;
    read_loop: LOOP
        FETCH cur INTO username, userhost;
        IF done THEN
            LEAVE read_loop;
        END IF;
        SET @s = CONCAT('DROP USER IF EXISTS `', username, '`@`', userhost, '`;');
        PREPARE stmt FROM @s;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
    END LOOP;
    CLOSE cur;
END$$
DELIMITER ;

CALL drop_tenancy_users();
DROP PROCEDURE drop_tenancy_users;
FLUSH PRIVILEGES;
EOF
docker compose exec -i -T -e MYSQL_PWD="$PASS" "$SVC_MARIA" mysql -uroot < "$SQL_FILE" \
    || die "No pude borrar los usuarios tenancy. Revisa el log de MariaDB"
rm -f "$SQL_FILE"
ok "Usuarios tenancy borrados"

echo "RUN: Recreando usuarios tenancy..."
docker compose exec -T "$SVC_FPM" php artisan passwords || warn "passwords falló"
docker compose exec -T "$SVC_FPM" php artisan tenancy:recreate || warn "tenancy:recreate falló"

#==========================================================================================
# 9. CACHÉS (limpiar, luego cachear)
#==========================================================================================
echo "RUN: Limpiando y regenerando cachés..."
docker compose exec -T "$SVC_FPM" php artisan optimize:clear
docker compose exec -T "$SVC_FPM" php artisan config:cache || warn "config:cache falló"
if ! docker compose exec -T "$SVC_FPM" php artisan route:cache; then
    warn "route:cache falló; se deja sin caché de rutas"
    docker compose exec -T "$SVC_FPM" php artisan route:clear
fi
docker compose exec -T "$SVC_FPM" chmod -R 775 vendor/mpdf 2>/dev/null || true

#==========================================================================================
# 10. VERIFICACIÓN
#==========================================================================================
echo
echo "================ VERIFICACIÓN ================"
FAIL=0
for svc in "$SVC_FPM" "$SVC_SUP" "$SVC_SCHED"; do
    [ -n "$svc" ] || continue
    v=$(docker compose exec -T "$svc" php -r 'echo PHP_VERSION;' 2>/dev/null)
    if [ "$v" = "$PHP_OK" ]; then ok "$svc: PHP $v"; else warn "$svc: PHP '${v:-no responde}'"; FAIL=1; fi
done

code=$(curl -skL -o /dev/null -m 20 -w '%{http_code}' --resolve "$DOM:443:127.0.0.1" "https://$DOM/")
case "$code" in
    5??|000) warn "https://$DOM/ -> $code"; FAIL=1 ;;
    *)       ok "https://$DOM/ -> $code" ;;
esac
docker compose ps
echo "=============================================="

if [ "$FAIL" = 0 ]; then
    ok "Listo. Prueba un login de tenant, el listado de comprobantes y una emisión de prueba."
    [ "$BACKUP_WANTED" = 1 ] && echo "Respaldo de BD: /root/backups/upgrade-$NOMBRE/ (el más reciente)"
else
    warn "Hay verificaciones fallidas. Revisa: docker compose logs $SVC_FPM --tail 30"
    echo "Rollback: cp $BACKUP docker-compose.yml && docker compose up -d --force-recreate"
    exit 1
fi