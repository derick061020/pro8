#!/usr/bin/env python3
"""Vincula cada página de resources/docs/api con el método del SDK.

Lee openapi.yaml y las clases ya generadas en sdks/php para saber la clase
y el operationId. Escribe una página por lenguaje en las secciones SDK de
tenant y system, y añade al final de cada ficha un bloque con la llamada.

Uso, desde la raíz del repo:
  python3 scripts/link-sdk-sections.py
"""

from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
SPEC = ROOT / "resources/docs/api/openapi.yaml"
PHP_API = ROOT / "sdks/php/lib/Api"
DOCS = ROOT / "resources/docs/api"

LANGUAGES = (
    {
        "slug": "php",
        "label": "PHP",
        "position": 1,
        "dir": "sdks/php",
        "style": "camel",
        "call": "{cls}::{method}",
        "note": "Namespace `Pro9\\Api`. El host se fija con `Configuration::setHost()` y el Bearer con `setAccessToken()`.",
    },
    {
        "slug": "javascript",
        "label": "JavaScript",
        "position": 2,
        "dir": "sdks/javascript",
        "style": "camel",
        "call": "{cls}.{method}",
        "note": "Paquete `pro9-api` en `sdks/javascript`. El host es el `basePath` del cliente.",
    },
    {
        "slug": "typescript",
        "label": "TypeScript",
        "position": 3,
        "dir": "sdks/typescript",
        "style": "camel",
        "call": "{cls}.{method}",
        "note": "Paquete `pro9-api` (`typescript-fetch`) en `sdks/typescript`. El host va en `Configuration.basePath` y el Bearer en `accessToken`.",
    },
    {
        "slug": "java",
        "label": "Java",
        "position": 4,
        "dir": "sdks/java",
        "style": "camel",
        "call": "{cls}.{method}",
        "note": "Paquete `com.pro9` (OkHttp + Gson) en `sdks/java`. El host se cambia en `ApiClient.setBasePath()`.",
    },
    {
        "slug": "python",
        "label": "Python",
        "position": 5,
        "dir": "sdks/python",
        "style": "snake",
        "call": "{cls}.{method}",
        "note": "Paquete `pro9_api` en `sdks/python`. El host es `host` de `Configuration` y el Bearer, `access_token`.",
    },
    {
        "slug": "csharp",
        "label": "C#",
        "position": 6,
        "dir": "sdks/csharp",
        "style": "pascal",
        "suffix": "Async",
        "call": "{cls}.{method}",
        "note": "Paquete `Pro9.Api` (`net8.0`) en `sdks/csharp`. El host va en `BasePath` de la configuración. Los métodos son asíncronos (`…Async`).",
    },
    {
        "slug": "go",
        "label": "Go",
        "position": 7,
        "dir": "sdks/go",
        "style": "pascal",
        "class_suffix": "APIService",
        "call": "{cls}.{method}",
        "note": "Módulo `pro9` en `sdks/go`. El tipo de cada sección termina en `APIService`. El host es el server de `Configuration`.",
    },
    {
        "slug": "ruby",
        "label": "Ruby",
        "position": 8,
        "dir": "sdks/ruby",
        "style": "snake",
        "call": "{cls}.{method}",
        "note": "Gem `pro9_api` en `sdks/ruby`. El host se asigna en la configuración del cliente.",
    },
    {
        "slug": "kotlin",
        "label": "Kotlin",
        "position": 9,
        "dir": "sdks/kotlin",
        "style": "camel",
        "call": "{cls}.{method}",
        "note": "Paquete `com.pro9` en `sdks/kotlin`. El host es `baseUrl` del cliente.",
    },
    {
        "slug": "dart",
        "label": "Dart",
        "position": 10,
        "dir": "sdks/dart",
        "style": "camel",
        "call": "{cls}.{method}",
        "note": "Paquete `pro9_api` en `sdks/dart`. El host va en el `basePath` del cliente.",
    },
    {
        "slug": "swift",
        "label": "Swift",
        "position": 11,
        "dir": "sdks/swift",
        "style": "camel",
        "class_suffix": "API",
        "call": "{cls}.{method}",
        "note": "Proyecto `Pro9Api` en `sdks/swift`. Cada sección es una clase `…API`. El host se cambia en la configuración del cliente.",
    },
)

MARKER_START = "<!-- sdk-clients -->"
MARKER_END = "<!-- /sdk-clients -->"
HTTP_METHODS = ("get", "post", "put", "patch", "delete", "head", "options", "trace")
ENDPOINT_RE = re.compile(
    r'<p class="docs-endpoint">.*?docs-http-method--([a-z]+)".*?<code>([^<]+)</code>',
    re.S,
)
FRONT_TITLE_RE = re.compile(r"^title:\s*(.+)$", re.M)


def slug(text: str) -> str:
    text = unicodedata.normalize("NFKD", text)
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    text = text.lower()
    text = re.sub(r"[^a-z0-9]+", "-", text)
    return text.strip("-")


def method_name(operation_id: str, style: str) -> str:
    if style == "pascal":
        return operation_id[:1].upper() + operation_id[1:]
    if style == "snake":
        snake = re.sub(r"([A-Z])", r"_\1", operation_id).lower().strip("_")
        return snake
    return operation_id


def segments(path: str) -> list[str]:
    return [part for part in path.strip("/").split("/") if part]


def paths_match(spec_path: str, doc_path: str) -> bool:
    if spec_path == doc_path:
        return True
    if doc_path == "/api/login" and spec_path.startswith("/api/login"):
        return True
    spec_segs = segments(spec_path)
    doc_segs = segments(doc_path)
    if len(spec_segs) != len(doc_segs):
        return False
    for spec_seg, doc_seg in zip(spec_segs, doc_segs):
        if spec_seg == doc_seg:
            continue
        if spec_seg.startswith("{") and spec_seg.endswith("}"):
            continue
        return False
    return True


def load_operations() -> list[dict]:
    spec = yaml.safe_load(SPEC.read_text())
    operations = []
    for path, item in (spec.get("paths") or {}).items():
        if not isinstance(item, dict):
            continue
        for method in HTTP_METHODS:
            op = item.get(method)
            if not isinstance(op, dict) or "operationId" not in op:
                continue
            tags = op.get("tags") or []
            operations.append(
                {
                    "method": method.upper(),
                    "path": path,
                    "operation_id": op["operationId"],
                    "summary": op.get("summary") or op["operationId"],
                    "tag": tags[0] if tags else "",
                    "server": op.get("x-pro9-server") or "",
                }
            )
    return operations


def load_classes() -> dict[str, str]:
    mapping = {}
    if not PHP_API.is_dir():
        return mapping
    for path in PHP_API.glob("*Api.php"):
        class_name = path.stem
        for match in re.finditer(r"public function (\w+)\(", path.read_text(errors="replace")):
            name = match.group(1)
            if name.endswith(("WithHttpInfo", "Async", "Request")):
                continue
            mapping[name] = class_name
    return mapping


def category_label(directory: Path) -> tuple[str, int]:
    meta_path = directory / "_category_.json"
    if not meta_path.is_file():
        return (directory.name, 99)
    meta = json.loads(meta_path.read_text())
    return (meta.get("label") or directory.name, int(meta.get("position") or 99))


def front_title(text: str, fallback: str) -> str:
    match = FRONT_TITLE_RE.search(text)
    if not match:
        return fallback
    return match.group(1).strip().strip("\"'")


def collect_pages(audience: str) -> list[dict]:
    root = DOCS / audience
    pages = []
    for path in sorted(root.rglob("*.md")):
        if path.parent == root:
            continue
        if path.parent.name == "sdk":
            continue
        text = path.read_text()
        match = ENDPOINT_RE.search(text)
        if not match:
            continue
        rel = path.relative_to(root).with_suffix("")
        section_dir = path.parent
        label, position = category_label(section_dir)
        pages.append(
            {
                "audience": audience,
                "method": match.group(1).upper(),
                "path": match.group(2).strip(),
                "title": front_title(text, path.stem),
                "section": label,
                "section_position": position,
                "section_slug": section_dir.name,
                "page_slug": path.stem,
                "docs_url": f"/docs/api/{audience}/{rel.as_posix()}",
                "file": path,
                "text": text,
            }
        )
    return pages


def match_operation(page: dict, operations: list[dict]) -> dict | None:
    preferred = "tenant_url" if page["audience"] == "tenant" else "system_url"
    found = [
        op
        for op in operations
        if op["method"] == page["method"] and paths_match(op["path"], page["path"])
    ]
    if not found:
        return None
    same_server = [op for op in found if op["server"] == preferred]
    if same_server:
        found = same_server
    found.sort(key=lambda op: (op["path"] != page["path"], len(op["path"])))
    return found[0]


def call_text(language: dict, class_name: str, operation_id: str) -> str:
    method = method_name(operation_id, language["style"]) + language.get("suffix", "")
    if class_name.endswith("Api") and language.get("class_suffix"):
        class_name = class_name[: -len("Api")] + language["class_suffix"]
    return language["call"].format(cls=class_name, method=method)


def render_language_page(audience: str, language: dict, pages: list[dict]) -> str:
    host = (
        "el subdominio de la empresa (`tenant_url`)"
        if audience == "tenant"
        else "el host del administrador (`system_url`)"
    )
    lines = [
        "---",
        f"title: {language['label']}",
        f"description: Cliente {language['label']} vinculado a las secciones de esta API.",
        f"sidebar_position: {language['position']}",
        f"sidebar_label: {language['label']}",
        "---",
        "",
        f"# {language['label']}",
        "",
        f"Cliente generado en `{language['dir']}`. {language['note']} El host de esta API es {host}.",
        "",
        "Regenerar todos los lenguajes: `bash scripts/generate-api-sdks.sh`.",
        "",
    ]
    sections: dict[str, list[dict]] = {}
    order: list[str] = []
    for page in pages:
        if page["section"] not in sections:
            sections[page["section"]] = []
            order.append(page["section"])
        sections[page["section"]].append(page)
    order.sort(key=lambda name: next(p["section_position"] for p in sections[name]))
    for name in order:
        group = sections[name]
        lines.append(f"## {name}")
        lines.append("")
        by_op: dict[str, list[dict]] = {}
        op_order: list[str] = []
        for page in group:
            key = page["operation_id"]
            if key not in by_op:
                by_op[key] = []
                op_order.append(key)
            by_op[key].append(page)
        for operation_id in op_order:
            sample = by_op[operation_id][0]
            lines.append(f"`{call_text(language, sample['class_name'], operation_id)}`")
            lines.append("")
            lines.append(f"`{sample['method']} {sample['spec_path']}`")
            lines.append("")
            for page in by_op[operation_id]:
                lines.append(f"- [{page['title']}]({page['docs_url']})")
            lines.append("")
    return "\n".join(lines).rstrip() + "\n"


def clients_block(page: dict) -> str:
    lines = [
        MARKER_START,
        "## Nombre en el SDK",
        "",
        "El cuerpo de la consulta es el JSON de la sección Cuerpo. "
        f"Si instalas el paquete generado en `sdks/`, esa misma petición es el método `{page['operation_id']}`.",
        "",
        "| Lenguaje | Llamada |",
        "|---|---|",
    ]
    anchor = slug(page["section"])
    for language in LANGUAGES:
        href = f"/docs/api/{page['audience']}/sdk/{language['slug']}#{anchor}"
        call = call_text(language, page["class_name"], page["operation_id"])
        lines.append(f"| [{language['label']}]({href}) | `{call}` |")
    lines.append(MARKER_END)
    return "\n".join(lines)


def upsert_block(text: str, block: str) -> str:
    pattern = re.compile(
        re.escape(MARKER_START) + r".*?" + re.escape(MARKER_END) + r"\n?",
        re.S,
    )
    if pattern.search(text):
        return pattern.sub(block + "\n", text).rstrip() + "\n"
    return text.rstrip() + "\n\n" + block + "\n"


def intro_section(audience: str) -> str:
    items = "\n".join(
        f"- [{language['label']}](/docs/api/{audience}/sdk/{language['slug']})"
        for language in LANGUAGES
    )
    return (
        f"{MARKER_START}\n"
        "## Clientes generados\n\n"
        "Cada sección de esta API está vinculada al método equivalente del cliente. "
        "El código vive en `sdks/` y se regenera con `bash scripts/generate-api-sdks.sh`.\n\n"
        f"{items}\n"
        f"{MARKER_END}"
    )


def write_category(audience: str) -> None:
    directory = DOCS / audience / "sdk"
    directory.mkdir(parents=True, exist_ok=True)
    payload = {
        "label": "SDKs",
        "position": 90,
        "link": {
            "type": "generated-index",
            "slug": "sdk",
            "description": "Clientes generados, con el método de cada sección.",
        },
    }
    (directory / "_category_.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n")


def main() -> None:
    operations = load_operations()
    classes = load_classes()
    unmatched = []
    for audience in ("tenant", "system"):
        pages = collect_pages(audience)
        linked = []
        for page in pages:
            op = match_operation(page, operations)
            if op is None:
                unmatched.append(f"{audience} {page['method']} {page['path']} ({page['file'].name})")
                continue
            class_name = classes.get(op["operation_id"])
            if not class_name:
                unmatched.append(f"sin clase {op['operation_id']} ({page['file'].name})")
                continue
            page["operation_id"] = op["operation_id"]
            page["class_name"] = class_name
            page["spec_path"] = op["path"]
            page["file"].write_text(upsert_block(page["text"], clients_block(page)))
            linked.append(page)
        write_category(audience)
        for language in LANGUAGES:
            target = DOCS / audience / "sdk" / f"{language['slug']}.md"
            target.write_text(render_language_page(audience, language, linked))
        intro = DOCS / audience / "introduccion.md"
        if intro.is_file():
            intro.write_text(upsert_block(intro.read_text(), intro_section(audience)))
        print(f"{audience}: {len(linked)} fichas vinculadas, {len(LANGUAGES)} lenguajes")
    if unmatched:
        print("Sin vínculo:")
        for line in unmatched:
            print(" -", line)


if __name__ == "__main__":
    main()
