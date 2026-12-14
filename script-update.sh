#!/bin/bash

BRANCH=${1:-'master'}
SERVICE_NUMBER=${2:-'1'}

git pull origin "$BRANCH"

docker-compose exec -T fpm$SERVICE_NUMBER composer install
docker-compose exec -T fpm$SERVICE_NUMBER php artisan migrate
docker-compose exec -T fpm$SERVICE_NUMBER php artisan tenancy:migrate
docker-compose exec -T fpm$SERVICE_NUMBER php artisan cache:clear
docker-compose exec -T fpm$SERVICE_NUMBER php artisan config:cache
# Rutas compiladas (las rutas ya no dependen del host del tenant). Si se agrega
# o cambia una ruta, este paso es obligatorio: sin él se sirven las rutas viejas.
docker-compose exec -T fpm$SERVICE_NUMBER php artisan route:cache
docker-compose exec -T fpm$SERVICE_NUMBER chmod -R 777 vendor/mpdf/mpdf




