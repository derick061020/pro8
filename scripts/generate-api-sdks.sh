#!/usr/bin/env bash
# Genera la spec OpenAPI y los clientes de la API Pro9.
#
# Uso, desde la raíz del repo:
#   bash scripts/generate-api-sdks.sh
#
# Qué hace:
#   1. Convierte la colección Postman local a OpenAPI con postman-to-openapi
#      (CLI p2o). No se versiona: por defecto ~/Downloads/pro9-api.postman_collection.json.
#      Otra ruta: PRO9_POSTMAN_COLLECTION=/ruta/coleccion.json bash scripts/generate-api-sdks.sh
#   2. Ajusta servers, seguridad y operationId (scripts/adjust-openapi.py).
#   3. Valida con Redocly. Si hay errores, se detiene.
#   4. Genera los clientes en sdks/:
#      php, typescript, javascript, java, python, csharp, go, ruby,
#      kotlin, dart y swift.
#      sdks/ está en .gitignore: el código generado no se versiona.
#      Sí se versionan openapi.yaml y estos scripts. La colección Postman no.
#
# Uso parcial (solo algunos generadores, por nombre de salida):
#   bash scripts/generate-api-sdks.sh python csharp go
#
# Requisitos: Node.js, npm, Python 3 con PyYAML, y Java.
# No usa php artisan ni compila assets del frontend.
# Un fallo de un generador no cancela los otros.

set -euo pipefail
export PYTHONDONTWRITEBYTECODE=1

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

COLLECTION="${PRO9_POSTMAN_COLLECTION:-${HOME}/Downloads/pro9-api.postman_collection.json}"
SPEC="resources/docs/api/openapi.yaml"
OPTIONS="scripts/postman-to-openapi.options.json"
RAW="$(mktemp "${TMPDIR:-/tmp}/pro9-openapi-raw.XXXXXX.yaml")"
trap 'rm -f "$RAW"' EXIT

if [[ ! -f "$COLLECTION" ]]; then
  echo "No está la colección: $COLLECTION" >&2
  exit 1
fi

echo "==> Postman → OpenAPI (p2o)"
# El paquete avisa si Node es >= 20; la conversión funciona igual.
# stdout del CLI repite el YAML entero: se descarta porque -f ya escribe el archivo.
npm exec --yes --package postman-to-openapi@3.0.1 -- p2o "$COLLECTION" -f "$RAW" -o "$OPTIONS" >/dev/null

echo "==> Ajuste de servers, seguridad y operationId"
python3 scripts/adjust-openapi.py "$COLLECTION" "$RAW" "$SPEC"

echo "==> Redocly lint"
# Hay cientos de warnings operation-4xx-response; no deben cortar el lint.
npx --yes @redocly/cli lint "$SPEC" --format=summary --max-problems=5000

generate() {
  local generator="$1"
  local out="$2"
  shift 2
  local log
  log="$(mktemp "${TMPDIR:-/tmp}/pro9-sdk-${generator}.XXXXXX.log")"
  echo "==> Generando ${generator} → ${out}"
  rm -rf "$out"
  if npx --yes @openapitools/openapi-generator-cli generate \
      -i "$SPEC" \
      -g "$generator" \
      -o "$out" \
      "$@" >"$log" 2>&1; then
    echo "OK ${generator} (log: ${log})"
    return 0
  fi
  echo "FALLO ${generator}. Comando: npx @openapitools/openapi-generator-cli generate -i ${SPEC} -g ${generator} -o ${out} $*" >&2
  tail -50 "$log" >&2
  return 1
}

# Nombres de salida (el argumento opcional del script). El generador OpenAPI
# va aparte cuando el id no coincide con la carpeta (typescript-fetch, swift5).
want() {
  local name="$1"
  if [[ "$#" -eq 1 && ${#ONLY[@]} -eq 0 ]]; then
    return 0
  fi
  local item
  for item in "${ONLY[@]}"; do
    if [[ "$item" == "$name" ]]; then
      return 0
    fi
  done
  return 1
}

ONLY=("$@")
failed=0
run() {
  local name="$1"
  shift
  if ! want "$name"; then
    return 0
  fi
  generate "$@" || failed=1
}

run php php sdks/php --additional-properties=invokerPackage=Pro9\\Api
run typescript typescript-fetch sdks/typescript --additional-properties=npmName=pro9-api,supportsES6=true
run javascript javascript sdks/javascript --additional-properties=projectName=pro9-api
run java java sdks/java \
  --additional-properties=groupId=com.pro9,artifactId=pro9-api,apiPackage=com.pro9.api,modelPackage=com.pro9.model,invokerPackage=com.pro9.client,hideGenerationTimestamp=true
run python python sdks/python --additional-properties=packageName=pro9_api,projectName=pro9-api
run csharp csharp sdks/csharp --additional-properties=packageName=Pro9.Api,targetFramework=net8.0,netCoreProjectFile=true
run go go sdks/go --additional-properties=packageName=pro9
run ruby ruby sdks/ruby --additional-properties=gemName=pro9_api,moduleName=Pro9Api
run kotlin kotlin sdks/kotlin --additional-properties=groupId=com.pro9,artifactId=pro9-api,packageName=com.pro9
run dart dart sdks/dart --additional-properties=pubName=pro9_api
run swift swift5 sdks/swift --additional-properties=projectName=Pro9Api

echo "==> Tamaños"
du -sh sdks/php sdks/typescript sdks/javascript sdks/java sdks/python sdks/csharp sdks/go sdks/ruby sdks/kotlin sdks/dart sdks/swift 2>/dev/null || true

echo "==> Vínculos en resources/docs/api"
python3 scripts/link-sdk-sections.py

if [[ "$failed" -ne 0 ]]; then
  echo "Uno o más generadores fallaron." >&2
  exit 1
fi

echo "Listo. Spec: ${SPEC}"
