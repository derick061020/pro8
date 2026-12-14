#!/usr/bin/env python3
"""Documenta en resources/docs/api/tenant los endpoints de la colección Postman.

Para cada request de las carpetas elegidas que todavía no tenga página:

- crea la página Markdown (mismo formato que las páginas escritas a mano:
  endpoint, autenticación, descripción, parámetros, cuerpo, respuestas y el
  bloque "Pruébalo")
- agrega la operación a tenant/openapi.json para que el bloque "Pruébalo"
  la encuentre

No sobrescribe páginas existentes ni operaciones que ya estén en la spec,
así que se puede volver a correr cuando la colección crezca.

Uso, desde la raíz del repo:
  python3 scripts/postman-to-docs.py            # todas las carpetas
  python3 scripts/postman-to-docs.py 21 22 9    # carpetas por número
  python3 scripts/postman-to-docs.py --dry-run  # solo lista lo que haría
"""

from __future__ import annotations

import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
API = ROOT / "resources/docs/api"
COLLECTION = API / "postman/api-facturador.postman_collection.json"
TENANT = API / "tenant"
SPEC = TENANT / "openapi.json"

# Carpeta de Postman (número) -> carpeta de la doc. Un callable decide por path.
CRITICAL = ["0", "10", "11", "14", "15", "16", "17", "18", "19", "20", "23", "26", "28"]

FOLDER_DIR = {
    "0": "consultas",
    "10": "notas-de-venta",
    "11": "cotizaciones",
    "14": "transporte",
    "15": "clientes",
    "16": "productos",
    "17": "comprobantes",
    "18": lambda path: "resumenes" if "/summaries" in path else "anulacion-facturas",
    "19": "liquidaciones-compra",
    "20": "guias-remision",
    "23": "inventario",
    "26": "consultas",
    "28": "descargas",
    "1": "establecimientos",
    "2": "series",
    "3": "usuarios",
    "4": "almacenes",
    "5": "cuentas-bancarias",
    "6": "gastos",
    "7": "ingresos",
    "8": "catalogos-gastos-ingresos",
    "9": "compras",
    "12": "pedidos",
    "13": "categorias-marcas",
    "21": "caja",
    "22": "pagos",
    "24": "restaurante",
    "25": "reportes",
    "27": "configuracion",
    "29": "mensajeria",
    "30": "consignaciones-ecommerce",
    "31": "catalogos",
    "32": "flujo-caja",
    "33": "suscripciones",
    "34": "reportes-cola",
    "35": "configuracion-sunat",
    "36": "sire",
}

# Carpetas cuya descripción general va en la página "Antes de empezar" de su sección.
# La 0 y la 18 no: comparten sección con otras.
OVERVIEW_SKIP = {"0", "18"}

# Categorías de la doc: posición, etiqueta, descripción y tag de OpenAPI.
CATEGORIES = {
    "facturas": (1, None, None, "Comprobantes"),
    "boletas": (2, None, None, "Comprobantes"),
    "notas": (3, None, None, "Comprobantes"),
    "comprobantes": (4, "Consulta y gestión de comprobantes",
                     "Ver, listar, editar, enviar por correo o WhatsApp y emitir notas de comprobantes ya emitidos; catálogos para vender.",
                     "Comprobantes"),
    "notas-de-venta": (5, None, None, "Notas de venta y cotizaciones"),
    "resumenes": (6, None, None, "Resúmenes y anulación de boletas"),
    "anulacion-facturas": (7, None, None, "Anulación de facturas"),
    "anulacion-boletas": (8, None, None, "Resúmenes y anulación de boletas"),
    "guias-remision": (9, None, None, "Guías de remisión"),
    "transporte": (10, "Conductores, vehículos y transportistas",
                   "Datos maestros que usan las guías de remisión: conductores, vehículos y empresas de transporte.",
                   "Conductores, vehículos y transportistas"),
    "cotizaciones": (11, None, None, "Notas de venta y cotizaciones"),
    "clientes": (12, "Clientes y proveedores",
                 "Alta, consulta, edición y baja de clientes y proveedores, con sus direcciones y ubigeos.",
                 "Clientes"),
    "productos": (13, None, None, "Productos e inventario"),
    "inventario": (14, None, None, "Productos e inventario"),
    "retenciones": (15, None, None, "Retenciones y percepciones"),
    "percepciones": (16, None, None, "Retenciones y percepciones"),
    "liquidaciones-compra": (17, "Liquidaciones de compra",
                             "Emisión de liquidaciones de compra (tipo 04).",
                             "Liquidaciones de compra"),
    "consultas": (18, "Consultas",
                  "Consultas de RUC, DNI, tipo de cambio y validación de comprobantes en SUNAT; versión de la API.",
                  "Consultas"),
    "descargas": (19, None, None, "Descargas"),
    # Empresa y configuración
    "establecimientos": (20, "Establecimientos", "Locales de la empresa: alta, edición, logo y cambio del establecimiento del usuario.", "Establecimientos"),
    "series": (21, "Series", "Series de comprobantes por establecimiento.", "Series"),
    "usuarios": (22, "Usuarios", "Usuarios del facturador: alta, edición y activación.", "Usuarios"),
    "almacenes": (23, "Almacenes", "Almacenes de los establecimientos.", "Almacenes"),
    "cuentas-bancarias": (24, "Cuentas bancarias", "Cuentas bancarias de la empresa, destino de cobros y pagos.", "Cuentas bancarias"),
    "configuracion": (25, "Configuración y empresa", "Datos de inicio, configuración de la app, permisos del usuario, tasa de IGV y cambio de empresa (multiusuario).", "Configuración y empresa"),
    "configuracion-sunat": (26, "Configuración SUNAT", "Paso a producción: certificado digital, envío directo, OSE o PSE, prueba de conexión y vuelta a demo.", "Configuración SUNAT"),
    "catalogos": (27, "Catálogos", "Valores de referencia activos de la empresa: tipos de documento, monedas, unidades, afectaciones, métodos de pago, etc.", "Catálogos"),
    "categorias-marcas": (28, "Categorías y marcas", "Categorías y marcas de productos.", "Categorías y marcas"),
    # Compras, ventas y dinero
    "compras": (29, "Compras", "Registro de compras, sus pagos y anulación.", "Compras"),
    "pedidos": (30, "Pedidos", "Pedidos de venta: alta, edición, anulación, catálogos y envío por correo.", "Pedidos"),
    "caja": (31, "Caja", "Apertura, cierre, ventas asociadas y reportes PDF de caja.", "Caja"),
    "pagos": (32, "Pagos de comprobantes", "Pagos de comprobantes (saldo, registro y eliminación) y bandeja de pagos recibidos por Yape o Plin.", "Pagos"),
    "flujo-caja": (33, "Configuración del flujo de caja", "Métodos de pago, opciones de caja y reportes por turno de caja.", "Flujo de caja"),
    "gastos": (34, "Gastos", "Gastos diversos (servicios, alquileres, etc.) con sus pagos.", "Gastos e ingresos"),
    "ingresos": (35, "Ingresos", "Ingresos diversos y movimientos de dinero de caja y bancos.", "Gastos e ingresos"),
    "catalogos-gastos-ingresos": (36, "Catálogos de gastos e ingresos", "Motivos, tipos y métodos de gastos e ingresos.", "Gastos e ingresos"),
    # Módulos
    "restaurante": (37, "Restaurante", "Mozos y PIN, carta, mesas y grupos, comandas e impresión de órdenes.", "Restaurante"),
    "consignaciones-ecommerce": (38, "Consignaciones, placas, e-commerce y Vendeya", "Consignados, placas de vehículos, pedidos de la tienda en línea y Vendeya.", "Consignaciones y e-commerce"),
    "suscripciones": (39, "Suscripciones", "Planes, suscriptores y cobros recurrentes con emisión del comprobante.", "Suscripciones"),
    "mensajeria": (40, "Mensajería", "Envío de comprobantes y mensajes por WhatsApp (QR o Cloud API).", "Mensajería"),
    # Reportes
    "reportes": (41, "Reportes", "Reportes de ventas, comprobantes, productos y cotizaciones.", "Reportes"),
    "reportes-cola": (42, "Reportes en cola", "Reportes grandes y descargas masivas que se generan en segundo plano.", "Reportes en cola"),
    "sire": (43, "SIRE", "Propuesta del Registro de Ventas (RVIE) y de Compras (RCE) de SUNAT: periodos, ticket, comparación con el sistema y aceptación.", "SIRE"),
}

METHODS = ("get", "post", "put", "patch", "delete")


def slugify(text: str) -> str:
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    text = text.lower()
    text = re.sub(r"[^a-z0-9]+", "-", text).strip("-")
    words = [w for w in text.split("-") if w not in ("de", "del", "la", "el", "los", "las", "un", "una", "o", "y", "en", "por", "para", "con")]
    return "-".join(words)[:60].strip("-") or "endpoint"


def norm(path: str) -> str:
    return re.sub(r"\{[^}]+\}", "{}", path.rstrip("/"))


def url_of(request: dict) -> dict:
    url = request.get("url", "")
    return {"raw": url} if isinstance(url, str) else url


def api_path(request: dict) -> str:
    raw = url_of(request).get("raw", "").split("?")[0]
    raw = re.sub(r"^\{\{[^}]+\}\}", "", raw)
    raw = re.sub(r"^https?://[^/]+", "", raw)
    raw = re.sub(r"\{\{([^}]+)\}\}", r"{\1}", raw)
    raw = re.sub(r"/:([A-Za-z0-9_]+)", r"/{\1}", raw)
    return raw.rstrip("/") or "/"


def first_sentence(text: str) -> str:
    text = re.sub(r"[*`]", "", (text or "").strip().split("\n")[0])
    m = re.match(r"(.+?[.:])(\s|$)", text)
    return (m.group(1) if m else text).rstrip(":").strip()


def subst_vars(text: str, variables: dict) -> str:
    def repl(m):
        key = m.group(1)
        return str(variables.get(key, key))
    return re.sub(r"\{\{\s*([^}\s]+)\s*\}\}", repl, text)


def parse_json(text: str, variables: dict):
    """Interpreta un cuerpo JSON con variables {{x}} (entre comillas o no)."""
    if not text or not text.strip():
        return None
    def bare(m):
        value = variables.get(m.group(1), 1)
        return json.dumps(value) if not str(value).lstrip("-").replace(".", "", 1).isdigit() else str(value)
    candidate = re.sub(r'(?<!")\{\{\s*([^}\s]+)\s*\}\}(?!")', bare, text)
    candidate = subst_vars(candidate, variables)
    try:
        return json.loads(candidate)
    except ValueError:
        # Comentarios // al estilo Postman
        try:
            return json.loads(re.sub(r"^\s*//.*$", "", candidate, flags=re.M))
        except ValueError:
            return None


def pretty(value) -> str:
    return json.dumps(value, ensure_ascii=False, indent=2)


def cell(text) -> str:
    return docs_text(str(text or "")).replace("|", "\\|").replace("\n", " ").strip()


def section_link(number: str) -> str:
    target = FOLDER_DIR.get(number)
    if target is None:
        return f"carpeta {number}"
    dirname = target("/summaries") if callable(target) else target
    label = CATEGORIES.get(dirname, (0, None))[1]
    category = TENANT / dirname / "_category_.json"
    if not label and category.exists():
        label = json.loads(category.read_text(encoding="utf-8")).get("label")
    return f"sección [{label or dirname}](/docs/api/tenant/{dirname})"


def docs_text(text: str) -> str:
    """Cambia las referencias a carpetas de Postman por enlaces a la sección de la doc."""
    text = re.sub(r"carpeta \*{1,2}(\d+)\.[^*]+\*{1,2}", lambda m: section_link(m.group(1)), text)
    text = re.sub(r"carpeta (\d+)\b", lambda m: section_link(m.group(1)), text)
    text = re.sub(r"\b([Ee])sta carpeta\b", lambda m: ("E" if m.group(1) == "E" else "e") + "sta sección", text)
    # Instrucciones propias de Postman: no aplican fuera de la colección.
    text = text.replace("En Postman, la pestaña *Body → form-data* ya tiene todos los campos; deja", "Deja")
    text = re.sub(r"^En Postman: [^.\n]*\. ?", "", text, flags=re.M)
    text = re.sub(r" ?En Postman[^.\n]*\.(?= |$)", "", text, flags=re.M)
    text = text.replace("Bearer {{token}}", "Bearer <api_token>")
    text = text.replace("como en el resto de la colección", "como en el resto de la API")
    text = text.replace("cada request indica", "cada página indica").replace("indicado en cada request", "indicado en cada página")
    text = text.replace("En las URL, la variable `person_type` toma", "En las URL, `{tipo}` toma")
    text = text.replace("; `customer_id` / `supplier_id` guardan el id.", ".")
    text = re.sub(r"\{\{([A-Za-z0-9_]+)\}\}", r"{\1}", text)
    return text


def walk(items, trail):
    for it in items:
        if "item" in it:
            yield from walk(it["item"], trail + [it["name"]])
        elif "request" in it:
            yield trail, it


def build(item: dict, variables: dict, collection_auth: dict):
    req = item["request"]
    method = req.get("method", "GET").lower()
    path = api_path(req)
    url = url_of(req)
    description = docs_text((req.get("description") or "").strip())
    auth = req.get("auth") or collection_auth or {}
    no_auth = auth.get("type") == "noauth"

    path_params = []
    for name in re.findall(r"\{([^}]+)\}", path):
        desc = next((v.get("description", "") for v in url.get("variable", []) if v.get("key") == name), "")
        path_params.append({"name": name, "example": variables.get(name, ""), "description": desc})

    query = []
    for q in url.get("query", []) or []:
        if not q.get("key"):
            continue
        query.append({
            "name": q["key"],
            "example": subst_vars(str(q.get("value") or ""), variables),
            "description": q.get("description", "") if isinstance(q.get("description", ""), str) else q["description"].get("content", ""),
            "required": not q.get("disabled", False),
        })

    body = req.get("body") or {}
    mode = body.get("mode")
    json_body = raw_body = None
    form = []
    if mode == "raw" and body.get("raw", "").strip():
        json_body = parse_json(body["raw"], variables)
        raw_body = pretty(json_body) if json_body is not None else subst_vars(body["raw"], variables)
    elif mode in ("formdata", "urlencoded"):
        for f in body.get(mode, []):
            if f.get("disabled") and not f.get("key"):
                continue
            form.append({
                "name": f.get("key"),
                "type": f.get("type", "text"),
                "example": subst_vars(str(f.get("value") or ""), variables) if f.get("type") != "file" else "",
                "description": f.get("description", ""),
                "required": not f.get("disabled", False),
            })

    responses = []
    for r in item.get("response", []) or []:
        code = r.get("code") or 200
        parsed = parse_json(r.get("body") or "", variables)
        responses.append({"code": int(code), "name": r.get("name") or str(code), "json": parsed, "raw": r.get("body") or ""})

    name = item["name"]
    # Postman marca las rutas antiguas con "**Vía recomendada:** <otra ruta>".
    if description.startswith("**Vía recomendada:**") and "heredado" not in name.lower():
        name = f"{name} (heredado)"

    return {
        "name": name, "method": method, "path": path, "description": description,
        "no_auth": no_auth, "path_params": path_params, "query": query,
        "mode": mode, "json_body": json_body, "raw_body": raw_body, "form": form,
        "responses": responses,
    }


def markdown(ep: dict, position: int, spec_path: str) -> str:
    m = ep["method"].upper()
    summary = first_sentence(ep["description"]) or ep["name"]
    out = [
        "---",
        f"title: {ep['name']}",
        f"description: {json.dumps(summary, ensure_ascii=False)}",
        f"sidebar_position: {position}",
        f"sidebar_label: {m} {ep['name']}",
        "---",
        "",
        f"# {ep['name']}",
        "",
        f'<p class="docs-endpoint"><span class="docs-http-method docs-http-method--{ep["method"]}">{m}</span> <code>{ep["path"]}</code></p>',
        "",
        "**Autenticación:** " + ("ninguna." if ep["no_auth"] else "Bearer del usuario del tenant (`Authorization: Bearer <api_token>`)."),
        "",
    ]
    if ep["description"]:
        out += [ep["description"], ""]

    if ep["path_params"] or ep["query"]:
        out += ["## Parámetros", "", "| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |", "|---|---|---|---|---|"]
        for p in ep["path_params"]:
            out.append(f"| `{p['name']}` | ruta | sí | `{cell(p['example'])}` | {cell(p['description'])} |")
        for q in ep["query"]:
            example = f"`{cell(q['example'])}`" if q["example"] else ""
            out.append(f"| `{q['name']}` | query | {'sí' if q['required'] else 'no'} | {example} | {cell(q['description'])} |")
        out.append("")

    if ep["raw_body"]:
        out += ["## Cuerpo", "", "`Content-Type: application/json`", "", "```json", ep["raw_body"], "```", ""]
    elif ep["form"]:
        ctype = "multipart/form-data" if ep["mode"] == "formdata" else "application/x-www-form-urlencoded"
        out += ["## Cuerpo", "", f"`Content-Type: {ctype}`", "", "| Campo | Tipo | Obligatorio | Ejemplo | Descripción |", "|---|---|---|---|---|"]
        for f in ep["form"]:
            kind = "archivo" if f["type"] == "file" else "texto"
            example = f"`{cell(f['example'])}`" if f["example"] else ""
            out.append(f"| `{f['name']}` | {kind} | {'sí' if f['required'] else 'no'} | {example} | {cell(f['description'])} |")
        out.append("")

    if ep["responses"]:
        out += ["## Respuestas", ""]
        for r in ep["responses"]:
            title = re.sub(r"^\d{3}\s*[-—]\s*", "", r["name"])
            out += [f"### {r['code']} — {title}", ""]
            if r["json"] is not None:
                out += ["```json", pretty(r["json"]), "```", ""]
            elif r["raw"].strip():
                out += ["```", r["raw"].strip(), "```", ""]

    out += [
        "## Pruébalo",
        "",
        "Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.",
        "",
        f'<div class="docs-try" data-method="{ep["method"]}" data-path="{spec_path}"></div>',
        "",
    ]
    return "\n".join(out)


def op_id(name: str, used: set) -> str:
    base = "".join(w.capitalize() for w in slugify(name).split("-")) or "Operacion"
    candidate, n = base, 2
    while candidate in used:
        candidate, n = f"{base}{n}", n + 1
    used.add(candidate)
    return candidate


def operation(ep: dict, tag: str, used_ids: set, rename: dict) -> dict:
    op = {
        "tags": [tag],
        "summary": ep["name"],
        "operationId": op_id(ep["name"], used_ids),
        "description": ep["description"],
        "responses": {},
        "security": [] if ep["no_auth"] else [{"bearerAuth": []}],
    }
    params = []
    for p in ep["path_params"]:
        param = {"name": rename.get(p["name"], p["name"]), "in": "path", "required": True, "schema": {"type": "string"}}
        if p["example"] != "":
            param["example"] = str(p["example"])
        if p["description"]:
            param["description"] = p["description"]
        params.append(param)
    for q in ep["query"]:
        param = {"name": q["name"], "in": "query", "required": q["required"], "schema": {"type": "string"}}
        if q["example"]:
            param["example"] = q["example"]
        if q["description"]:
            param["description"] = q["description"]
        params.append(param)
    if params:
        op["parameters"] = params

    if ep["json_body"] is not None:
        op["requestBody"] = {"required": True, "content": {"application/json": {
            "schema": {"type": "object" if isinstance(ep["json_body"], dict) else "array"},
            "examples": {"e1": {"summary": ep["name"], "value": ep["json_body"]}},
        }}}
    elif ep["form"]:
        ctype = "multipart/form-data" if ep["mode"] == "formdata" else "application/x-www-form-urlencoded"
        props = {}
        for f in ep["form"]:
            prop = {"type": "string"}
            if f["type"] == "file":
                prop["format"] = "binary"
            elif f["example"]:
                prop["example"] = f["example"]
            if f["description"]:
                prop["description"] = f["description"]
            props[f["name"]] = prop
        required = [f["name"] for f in ep["form"] if f["required"]]
        schema = {"type": "object", "properties": props}
        if required:
            schema["required"] = required
        op["requestBody"] = {"required": True, "content": {ctype: {"schema": schema}}}

    for r in ep["responses"]:
        code = str(r["code"])
        entry = op["responses"].setdefault(code, {"description": re.sub(r"^\d{3}\s*[-—]\s*", "", r["name"])})
        if r["json"] is not None:
            content = entry.setdefault("content", {"application/json": {"schema": {"type": "object"}, "examples": {}}})
            examples = content["application/json"]["examples"]
            examples[f"e{len(examples) + 1}"] = {"summary": re.sub(r"^\d{3}\s*[-—]\s*", "", r["name"]), "value": r["json"]}
    if not op["responses"]:
        op["responses"]["200"] = {"description": "Respuesta correcta"}
    return op


def page_position(directory: Path) -> int:
    positions = [0]
    for md in directory.glob("*.md"):
        m = re.search(r"^sidebar_position:\s*(\d+)", md.read_text(encoding="utf-8"), re.M)
        if m:
            positions.append(int(m.group(1)))
    return max(positions) + 1


def overview_page(folder: str, text: str) -> str:
    """Reglas generales de una carpeta de Postman (permisos, flujo, formatos)."""
    label = re.sub(r"^\d+\.\s*", "", folder)
    plain = [l for l in text.splitlines() if l.strip() and not l.lstrip().startswith("**Quién puede usarlo")]
    summary = first_sentence(plain[0]) if plain else label
    return "\n".join([
        "---",
        "title: Antes de empezar",
        f"description: {json.dumps(summary or label, ensure_ascii=False)}",
        "sidebar_position: 0",
        "sidebar_label: Antes de empezar",
        "---",
        "",
        f"# {label}: antes de empezar",
        "",
        text,
        "",
    ])


def documented(spec: dict) -> set:
    keys = {(m, norm(p)) for p, ops in spec["paths"].items() for m in ops if m in METHODS}
    for md in TENANT.rglob("*.md"):
        for m, p in re.findall(r'docs-http-method--([a-z]+)">[A-Z]+</span> <code>([^<]+)</code>', md.read_text(encoding="utf-8")):
            keys.add((m, norm(p)))
    return keys


def main(argv):
    dry = "--dry-run" in argv
    folders = [a.rstrip(".") for a in argv if not a.startswith("--")] or list(FOLDER_DIR)
    collection = json.loads(COLLECTION.read_text(encoding="utf-8"))
    variables = {v["key"]: v.get("value", "") for v in collection.get("variable", [])}
    spec = json.loads(SPEC.read_text(encoding="utf-8"))
    done = documented(spec)
    used_ids = {op.get("operationId") for ops in spec["paths"].values() for op in ops.values() if isinstance(op, dict)}
    existing_paths = {norm(p): p for p in spec["paths"]}
    tags = {t["name"] for t in spec.get("tags", [])}

    created = []
    for top in collection["item"]:
        number = top["name"].split(".")[0]
        if number not in folders or number not in FOLDER_DIR:
            continue
        overview_text = docs_text((top.get("description") or "").strip())
        if number not in OVERVIEW_SKIP and overview_text and not callable(FOLDER_DIR[number]):
            overview = TENANT / FOLDER_DIR[number] / "antes-de-empezar.md"
            if not overview.exists():
                created.append(f"{'':6} {'(reglas de la sección)':55} -> {overview.relative_to(TENANT)}")
                if not dry:
                    overview.parent.mkdir(exist_ok=True)
                    overview.write_text(overview_page(top["name"], overview_text), encoding="utf-8")
        for trail, item in walk(top.get("item", []), [top["name"]]):
            ep = build(item, variables, collection.get("auth"))
            key = (ep["method"], norm(ep["path"]))
            if key in done:
                continue
            done.add(key)

            # Mismo path con otros nombres de variable: se reutiliza el de la spec.
            spec_path = existing_paths.get(norm(ep["path"]), ep["path"])
            rename = dict(zip(re.findall(r"\{([^}]+)\}", ep["path"]), re.findall(r"\{([^}]+)\}", spec_path)))
            existing_paths.setdefault(norm(ep["path"]), spec_path)

            target = FOLDER_DIR[number]
            dirname = target(ep["path"]) if callable(target) else target
            directory = TENANT / dirname
            slug = slugify(ep["name"])
            md = directory / f"{slug}.md"
            n = 2
            while md.exists():
                md = directory / f"{slug}-{n}.md"
                n += 1
            tag = CATEGORIES[dirname][3]
            created.append(f"{ep['method'].upper():6} {ep['path']:55} -> {md.relative_to(TENANT)}")
            if dry:
                continue

            directory.mkdir(exist_ok=True)
            md.write_text(markdown(ep, page_position(directory), spec_path), encoding="utf-8")
            spec["paths"].setdefault(spec_path, {})[ep["method"]] = operation(ep, tag, used_ids, rename)
            if tag not in tags:
                spec.setdefault("tags", []).append({"name": tag})
                tags.add(tag)

    if not dry:
        for dirname, (position, label, description, _tag) in CATEGORIES.items():
            path = TENANT / dirname / "_category_.json"
            if not path.parent.exists():
                continue
            data = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {
                "label": label, "link": {"type": "generated-index", "slug": dirname, "description": description}}
            data["position"] = position
            if label:
                data["label"] = label
                data.setdefault("link", {"type": "generated-index", "slug": dirname})["description"] = description
            ordered = {"label": data["label"], "position": data["position"], **{k: v for k, v in data.items() if k not in ("label", "position")}}
            path.write_text(json.dumps(ordered, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        SPEC.write_text(json.dumps(spec, ensure_ascii=False, indent=2), encoding="utf-8")

    print("\n".join(created))
    print(f"\n{len(created)} endpoints {'por documentar' if dry else 'documentados'}.")


if __name__ == "__main__":
    main(sys.argv[1:])
