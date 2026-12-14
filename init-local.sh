#!/bin/bash

# ============================================================
# Script de Inicialización Local - Facturador PRO 9 (Docker)
# ============================================================

set -e

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

echo "⚙️  Verificando archivos de configuración previos..."

# 1. Verificar / Crear .env si no existe
if [ ! -f ".env" ]; then
    if [ -f ".env.example" ]; then
        echo "📄 Creando .env a partir de .env.example..."
        cp .env.example .env
    else
        echo "⚠️ No se encontró .env ni .env.example"
    fi
fi

# 2. Verificar / Crear centrifugo.json
if [ ! -f "centrifugo.json" ]; then
    echo "📄 Creando centrifugo.json..."
    cat << 'EOF' > centrifugo.json
{
  "client": {
    "allowed_origins": ["*"],
    "insecure": true
  },
  "health": {
    "enabled": true
  },
  "channel": {
    "namespaces": [
      {
        "name": "restaurant",
        "allow_subscribe_for_anonymous": true,
        "allow_publish_for_anonymous": false
      }
    ]
  },
  "log": {
    "level": "info"
  }
}
EOF
    echo "✅ centrifugo.json creado."
fi

# 3. Verificar / Crear supervisor.conf
if [ ! -f "supervisor.conf" ]; then
    if [ -f "supervisor.conf.example" ]; then
        echo "📄 Creando supervisor.conf desde supervisor.conf.example..."
        cp supervisor.conf.example supervisor.conf
    fi
fi

if [ -f "supervisor.conf" ] && ! grep -q '\[unix_http_server\]' supervisor.conf; then
    echo "🔧 Agregando interfaz de control (unix_http_server) a supervisor.conf..."
    cat << 'EOF' >> supervisor.conf

[unix_http_server]
file=/var/run/supervisor.sock
chmod=0700

[rpcinterface:supervisor]
supervisor.rpcinterface_factory = supervisor.rpcinterface:make_main_rpcinterface

[supervisorctl]
serverurl=unix:///var/run/supervisor.sock
EOF
fi

# 4. Obtener contraseña de MariaDB desde el .env si existe
DB_PASS="secret"
if [ -f ".env" ]; then
    ENV_PASS=$(grep -E '^MYSQL_ROOT_PASSWORD=' .env | cut -d '=' -f2- | tr -d '"' | tr -d "'" || true)
    if [ -z "$ENV_PASS" ]; then
        ENV_PASS=$(grep -E '^DB_PASSWORD=' .env | cut -d '=' -f2- | tr -d '"' | tr -d "'" || true)
    fi
    if [ ! -z "$ENV_PASS" ]; then
        DB_PASS="$ENV_PASS"
    fi
fi

echo "🚀 Iniciando contenedores Docker..."
docker compose up -d

echo "⏳ Esperando a que MariaDB esté listo..."
for i in {1..60}; do
    if docker compose exec -T mariadb mysqladmin ping -h"localhost" -uroot -p"$DB_PASS" &> /dev/null; then
        echo "✅ MariaDB está listo."
        break
    fi
    if [ $i -eq 60 ]; then
        echo "⚠️  Tiempo de espera agotado para MariaDB."
    else
        echo "   Esperando MariaDB... ($i/60)"
        sleep 2
    fi
done

echo "⏳ Esperando a que Redis esté listo..."
for i in {1..30}; do
    if docker compose exec -T redis redis-cli ping &> /dev/null; then
        echo "✅ Redis está listo."
        break
    fi
    if [ $i -eq 30 ]; then
        echo "⚠️  Tiempo de espera agotado para Redis."
    else
        echo "   Esperando Redis... ($i/30)"
        sleep 1
    fi
done

echo "⏳ Esperando a que Centrifugo esté listo..."
for i in {1..30}; do
    if docker compose exec -T centrifugo wget -qO- http://localhost:8000/health &> /dev/null; then
        echo "✅ Centrifugo está listo."
        break
    fi
    if [ $i -eq 30 ]; then
        echo "⚠️  Centrifugo: no se confirmó el healthcheck (revisa 'docker compose logs centrifugo')"
    else
        echo "   Esperando Centrifugo... ($i/30)"
        sleep 1
    fi
done

# Pre-crear carpetas ANTES de composer install para evitar error de InvalidArgumentException en package:discover
echo "📁 Pre-creando carpetas y permisos de cache/storage en FPM..."
docker compose exec -T fpm bash -c "
    mkdir -p bootstrap/cache \
             storage/framework/cache/data \
             storage/framework/sessions \
             storage/framework/testing \
             storage/framework/views \
             storage/app/mozo \
             storage/app/vendeya \
             storage/logs &&
    chown -R www-data:www-data bootstrap/cache storage &&
    chmod -R 777 bootstrap/cache storage
"

echo "📦 Instalando dependencias con Composer (FPM)..."
docker compose exec -T fpm composer install --optimize-autoloader

echo "🔑 Generando Key de Laravel..."
docker compose exec -T fpm php artisan key:generate --force

echo "🔗 Creando enlace simbólico de storage..."
docker compose exec -T fpm php artisan storage:link || true

echo "🗄️  Ejecutando migraciones y seeders del sistema..."
docker compose exec -T fpm php artisan migrate:fresh --seed --force

echo "📁 Configurando permisos para desarrollo local y Docker..."
chmod -R 777 storage bootstrap/cache 2>/dev/null || true
docker compose exec -T fpm bash -c "
    chmod -R 777 storage bootstrap/cache &&
    chmod -R 777 vendor/mpdf 2>/dev/null || true &&
    git config --system --add safe.directory /var/www/html &&
    git config --system --add safe.directory '*' &&
    git config --system core.fileMode false
"

echo "⏳ Verificando workers de Supervisor..."
SUPERVISOR_SOCKET_READY=false
for i in {1..30}; do
    if docker compose exec -T supervisor test -S /var/run/supervisor.sock &> /dev/null; then
        SUPERVISOR_SOCKET_READY=true
        break
    fi
    sleep 1
done

if [ "$SUPERVISOR_SOCKET_READY" = true ]; then
    docker compose exec -T supervisor supervisorctl reread &> /dev/null || true
    docker compose exec -T supervisor supervisorctl update &> /dev/null || true
    docker compose exec -T supervisor supervisorctl start all &> /dev/null || true
    echo "✅ Supervisor configurado y activo."
fi

echo "🧹 Limpiando y optimizando caché de Laravel..."
docker compose exec -T fpm php artisan optimize:clear

echo ""
echo "=========================================================="
echo "🎉 ¡ENTORNO LOCAL INICIALIZADO CON ÉXITO!"
echo "=========================================================="
echo "🌐 URL Principal (Administrador): http://pro9.test  (o http://localhost)"
echo "👤 Usuario Admin: admin@gmail.com"
echo "🔑 Password:      123456"
echo ""
echo "📝 Recuerda agregar tu dominio a /etc/hosts si usas pro9.test:"
echo "   sudo sh -c 'echo \"127.0.0.1 pro9.test admin.pro9.test demo.pro9.test\" >> /etc/hosts'"
echo ""
echo "🛠️  Servicios levantados:"
echo "   - Web (Nginx):       http://localhost"
echo "   - PHP-FPM:           pro9_fpm (PHP 8.2)"
echo "   - MariaDB:           localhost:3306 (user: root, pass: $DB_PASS)"
echo "   - Redis:             localhost:6379"
echo "   - Supervisor:        pro9_supervisor (workers activos)"
echo "   - Centrifugo (WS):   http://localhost:8000 (API Key: centrifugo_secret_key)"
echo "=========================================================="
