#!/usr/bin/env python3
"""Ajusta el OpenAPI que produce postman-to-openapi para la API Pro9.

El conversor aplasta los tres hosts en URLs `http://{{var}}`, unifica todos
los Bearer en un solo esquema (e inventa un scheme `noauth` inválido) y, como
OpenAPI solo admite un método por path, se queda con uno de los dos
POST /api/login.

Este script:

- declara tres servers con variable de entorno y URL de ejemplo como default
- asigna a cada operación el server de su request (`x-pro9-server`)
- define bearer de tenant, sistema y notify, más los apiKey X-Machine-Token
  y X-Store-Secret, y los aplica según el auth de la colección
- deja POST /api/login como loginTenant y el login de sistema como
  loginSystem. El path de loginSystem es `/api/login{systemMarker}` con
  `systemMarker` igual a "" para que la URL HTTP sea POST {system_url}/api/login
- garantiza operationId únicos

Uso:
  python3 scripts/adjust-openapi.py COLECCION.yaml-o-json OPENAPI_CRUDO SALIDA
"""

from __future__ import annotations

import copy
import json
import re
import sys
from collections import Counter

import yaml

HTTP_METHODS = ("get", "post", "put", "patch", "delete", "head", "options", "trace")
DROP_HEADERS = {"accept", "content-type", "x-machine-token", "x-store-secret"}
BEARER_SCHEMES = {
    "{{token}}": "bearerToken",
    "{{system_token}}": "bearerSystemToken",
    "{{notify_token}}": "bearerNotifyToken",
}
SERVERS = (
    (
        "tenant_url",
        "https://empresa.midominio.com",
        "API del tenant (dominio del cliente). El host real es la variable de entorno tenant_url; la URL de ejemplo es solo el default.",
    ),
    (
        "system_url",
        "https://midominio.com",
        "API del sistema central. El host real es la variable de entorno system_url; la URL de ejemplo es solo el default.",
    ),
    (
        "base_url",
        "https://midominio.com",
        "Host para rutas sin dominio fijo. El host real es la variable de entorno base_url; la URL de ejemplo es solo el default.",
    ),
)


def camel(text: str) -> str:
    parts = re.findall(r"[A-Za-z0-9]+", text or "")
    if not parts:
        return "op"
    head = parts[0][:1].lower() + parts[0][1:]
    tail = "".join(part[:1].upper() + part[1:] for part in parts[1:])
    out = head + tail
    if out[0].isdigit():
        out = "op" + out
    return out


def norm_path(parts) -> str:
    segs = []
    for part in parts or []:
        part = str(part)
        if part.startswith(":"):
            segs.append("{" + part[1:] + "}")
        else:
            segs.append(part)
    return "/" + "/".join(segs)


def host_var(url) -> str:
    host = url.get("host") if isinstance(url, dict) else None
    if isinstance(host, list):
        host = host[0] if host else ""
    host = str(host or "").replace("{{", "").replace("}}", "")
    if host not in ("tenant_url", "system_url", "base_url"):
        raise SystemExit(f"Host inesperado en la colección: {host!r}")
    return host


def description_text(value) -> str:
    if isinstance(value, str):
        return value
    if isinstance(value, dict):
        content = value.get("content")
        return content if isinstance(content, str) else ""
    return ""


def header_names(req) -> set:
    names = set()
    for header in req.get("header") or []:
        if header.get("disabled"):
            continue
        names.add((header.get("key") or "").lower())
    return names


def bearer_value(auth) -> str | None:
    for item in auth.get("bearer") or []:
        if item.get("key") == "token":
            return item.get("value")
    return None


def security_for(req) -> list:
    auth = req.get("auth") or {}
    auth_type = auth.get("type")
    headers = header_names(req)
    schemes = []
    if auth_type == "bearer":
        raw = bearer_value(auth)
        scheme = BEARER_SCHEMES.get(raw)
        if scheme is None:
            raise SystemExit(f"Bearer no reconocido: {raw!r} en {req.get('url')}")
        schemes.append(scheme)
    elif auth_type not in ("noauth", None):
        raise SystemExit(f"Auth no reconocida: {auth_type!r}")
    if "x-store-secret" in headers:
        schemes.append("storeSecret")
    if "x-machine-token" in headers:
        schemes.append("machineToken")
    if not schemes:
        return []
    return [{name: [] for name in schemes}]


def strip_transport_headers(op: dict) -> None:
    params = op.get("parameters") or []
    kept = []
    for param in params:
        name = (param.get("name") or "").lower()
        if param.get("in") == "header" and name in DROP_HEADERS:
            continue
        kept.append(param)
    if kept:
        op["parameters"] = kept
    else:
        op.pop("parameters", None)


def unique_operation_id(base: str, method: str, path: str, used: set) -> str:
    if base not in used:
        used.add(base)
        return base
    parts = [part for part in path.strip("/").split("/") if part and not (part.startswith("{") and part.endswith("}"))]
    suffix_src = parts[-1] if parts else method
    suffix = camel(suffix_src)
    if suffix.lower() == base.lower():
        suffix = camel(method + " " + suffix_src)
    candidate = base + suffix[:1].upper() + suffix[1:]
    n = 2
    while candidate in used:
        candidate = f"{base}{suffix[:1].upper()}{suffix[1:]}{n}"
        n += 1
    used.add(candidate)
    return candidate


def server_object(var: str, default: str, description: str) -> dict:
    return {
        "url": "{" + var + "}",
        "description": description,
        "variables": {
            var: {
                "default": default,
                "description": (
                    f"Variable de entorno {var}. "
                    "Sustituir el default por el host del entorno."
                ),
            }
        },
    }


def system_marker_parameter() -> dict:
    return {
        "name": "systemMarker",
        "in": "path",
        "required": True,
        "description": (
            "Valor fijo: cadena vacía. Al sustituirlo, la ruta HTTP queda "
            "POST /api/login contra system_url. El parámetro distingue esta "
            "operación de loginTenant, que ocupa el path /api/login."
        ),
        "schema": {
            "type": "string",
            "default": "",
            "enum": [""],
        },
    }


def prepend_host(op: dict, host: str) -> None:
    note = f"Host: variable de entorno `{host}`."
    body = op.get("description") or ""
    if body.startswith(note):
        return
    op["description"] = f"{note}\n\n{body}" if body else note


def walk_requests(items, folders=None):
    folders = list(folders or [])
    for item in items:
        name = item.get("name") or ""
        if "item" in item and not item.get("request"):
            yield from walk_requests(item["item"], folders + [name])
            continue
        req = item.get("request")
        if not req:
            continue
        yield folders, item, req


def index_operations(spec: dict) -> dict:
    found = {}
    for path, item in (spec.get("paths") or {}).items():
        if not isinstance(item, dict):
            continue
        for method, op in item.items():
            if method not in HTTP_METHODS or not isinstance(op, dict):
                continue
            found[(method, path)] = op
    return found


def set_tenant_example(op: dict, req: dict) -> None:
    raw = (req.get("body") or {}).get("raw")
    if not raw:
        return
    try:
        example = json.loads(raw)
    except json.JSONDecodeError:
        return
    content = ((op.get("requestBody") or {}).get("content") or {}).get("application/json") or {}
    schema = content.get("schema")
    if isinstance(schema, dict):
        schema["example"] = example


def build(collection: dict, spec: dict) -> dict:
    indexed = index_operations(spec)
    used_ids = set()
    renames = []
    paths = {}
    security_counts = Counter()
    host_counts = Counter()

    for folders, item, req in walk_requests(collection.get("item") or []):
        method = (req.get("method") or "").lower()
        url = req.get("url") or {}
        path = norm_path(url.get("path") if isinstance(url, dict) else [])
        host = host_var(url if isinstance(url, dict) else {})
        key = (method, path)
        if key not in indexed:
            raise SystemExit(f"La conversión no tiene {method.upper()} {path}")
        op = copy.deepcopy(indexed[key])
        name = item.get("name") or ""
        is_login = method == "post" and path == "/api/login"
        if is_login and host == "tenant_url":
            op["operationId"] = "loginTenant"
            op["summary"] = name or "Login (tenant)"
            op["tags"] = [" > ".join(folders)] if folders else op.get("tags")
            postman_desc = description_text(req.get("description")) or description_text(item.get("description"))
            if postman_desc:
                op["description"] = postman_desc
            set_tenant_example(op, req)
            path_key = "/api/login"
        elif is_login and host == "system_url":
            op["operationId"] = "loginSystem"
            op["summary"] = name or "Login (sistema)"
            op["tags"] = [" > ".join(folders)] if folders else op.get("tags")
            extra = (
                "La ruta HTTP es POST /api/login contra system_url. "
                "Pasa `systemMarker` como cadena vacía: al sustituirse, el path queda `/api/login`. "
                "`loginTenant` es POST /api/login contra tenant_url."
            )
            current = op.get("description") or ""
            op["description"] = extra + ("\n\n" + current if current else "")
            params = [system_marker_parameter()]
            params.extend(op.get("parameters") or [])
            op["parameters"] = params
            path_key = "/api/login{systemMarker}"
        else:
            path_key = path

        base_id = op.get("operationId") or camel(name)
        if not re.match(r"^[A-Za-z_][A-Za-z0-9_]*$", base_id):
            base_id = camel(base_id)
        new_id = unique_operation_id(base_id, method, path_key, used_ids)
        if new_id != base_id:
            renames.append((base_id, new_id, method.upper(), path_key))
        op["operationId"] = new_id
        op["x-pro9-server"] = host
        op["security"] = security_for(req)
        strip_transport_headers(op)
        prepend_host(op, host)

        bucket = paths.setdefault(path_key, {})
        if method in bucket:
            raise SystemExit(f"Operación duplicada tras el ajuste: {method.upper()} {path_key}")
        bucket[method] = op
        security_counts[json.dumps(op["security"], ensure_ascii=False, sort_keys=True)] += 1
        host_counts[host] += 1

    info = copy.deepcopy(spec.get("info") or {})
    note = (
        "\n\n## Servers\n\n"
        "Hay tres servers. En cada uno el `url` es una variable de entorno y el default es solo un ejemplo:\n\n"
        "- `tenant_url`: dominio del cliente\n"
        "- `system_url`: dominio central\n"
        "- `base_url`: host sin dominio fijo\n\n"
        "Cada operación indica su server en `x-pro9-server`. "
        "Los dos POST /api/login quedan como `loginTenant` (`/api/login`, tenant_url) y "
        "`loginSystem` (`/api/login{systemMarker}` con `systemMarker` vacío, system_url; "
        "la URL HTTP es POST /api/login).\n\n"
        "Regenerar clientes: `bash scripts/generate-api-sdks.sh`.\n"
    )
    info["description"] = (info.get("description") or "").rstrip() + note

    out = {
        "openapi": "3.0.3",
        "info": info,
        "servers": [server_object(*item) for item in SERVERS],
        "paths": paths,
        "components": {
            "securitySchemes": {
                "bearerToken": {
                    "type": "http",
                    "scheme": "bearer",
                    "description": "Token del tenant. Variable de entorno `token`. Header Authorization: Bearer.",
                },
                "bearerSystemToken": {
                    "type": "http",
                    "scheme": "bearer",
                    "description": "Token del sistema central. Variable de entorno `system_token`. Header Authorization: Bearer.",
                },
                "bearerNotifyToken": {
                    "type": "http",
                    "scheme": "bearer",
                    "description": "Token de WhatsApp Notify. Variable de entorno `notify_token`. Header Authorization: Bearer.",
                },
                "machineToken": {
                    "type": "apiKey",
                    "in": "header",
                    "name": "X-Machine-Token",
                    "description": "Token de máquina de Sync. Variable de entorno `machine_token`.",
                },
                "storeSecret": {
                    "type": "apiKey",
                    "in": "header",
                    "name": "X-Store-Secret",
                    "description": "Secreto de tienda de Marketplace. Variable de entorno `store_secret`. Se envía junto al Bearer de sistema.",
                },
            }
        },
    }
    return out, security_counts, host_counts, renames


def main() -> None:
    if len(sys.argv) != 4:
        raise SystemExit("Uso: adjust-openapi.py COLECCION OPENAPI_CRUDO SALIDA")
    collection_path, raw_path, out_path = sys.argv[1:]
    with open(collection_path, encoding="utf-8") as handle:
        collection = json.load(handle)
    with open(raw_path, encoding="utf-8") as handle:
        spec = yaml.safe_load(handle)
    out, security_counts, host_counts, renames = build(collection, spec)
    ops = [
        (method, path, op.get("operationId"))
        for path, item in out["paths"].items()
        for method, op in item.items()
        if method in HTTP_METHODS
    ]
    ids = [op_id for _, _, op_id in ops]
    if len(ids) != len(set(ids)):
        dup = [item for item, count in Counter(ids).items() if count > 1]
        raise SystemExit(f"operationId duplicados: {dup}")
    if "loginTenant" not in ids or "loginSystem" not in ids:
        raise SystemExit("Faltan loginTenant o loginSystem")
    with open(out_path, "w", encoding="utf-8") as handle:
        yaml.safe_dump(
            out,
            handle,
            allow_unicode=True,
            sort_keys=False,
            width=120,
            default_flow_style=False,
        )
    print(f"operaciones: {len(ops)}")
    print(f"paths: {len(out['paths'])}")
    print("hosts:", dict(host_counts))
    print("security:")
    for key, count in security_counts.most_common():
        print(f"  {count:4} {key}")
    if renames:
        print("operationId desduplicados:")
        for old, new, method, path in renames:
            print(f"  {old} -> {new} ({method} {path})")
    else:
        print("operationId desduplicados: ninguno")


if __name__ == "__main__":
    main()
