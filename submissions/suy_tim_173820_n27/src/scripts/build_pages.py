#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build an offline web bundle and include the submitted architecture diagrams."""

from __future__ import annotations

import argparse
import html
import re
import shutil
import sys
from pathlib import Path

import yaml

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

SUBMISSION_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_WEB_SRC = SUBMISSION_ROOT / "web"
DEFAULT_OPENAPI = SUBMISSION_ROOT / "api" / "openapi.yaml"
DEFAULT_ARCH_MD = SUBMISSION_ROOT.parent / "report/thiet-ke-mvp/docs/architecture/architecture.md"
DEFAULT_OUT = SUBMISSION_ROOT / ".dist-pages"

WEB_ASSETS = [
    "index.html",
    "styles.css",
    "api-client.js",
    "static-runtime.js",
    "app.js",
    "catalog-seed.json",
]

STATIC_CONFIG_JS = """'use strict';

window.APP_CONFIG = {
  mode: 'static',
  apiBase: ''
};
"""


def build_arch_docs_html(architecture: str, operation_count: int) -> str:
    diagrams = []
    for section in re.split(r"(?m)^## ", architecture)[1:]:
        title, _, body = section.partition("\n")
        for block in re.findall(r"```mermaid\s*\n(.*?)```", body, flags=re.DOTALL):
            diagrams.append(f"<section><h2>{html.escape(title)}</h2><pre>{html.escape(block.strip())}</pre></section>")
    return f"""<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Kiến trúc HFCARE</title>
  <link rel="stylesheet" href="../styles.css">
  <style>
    main {{ max-width: 72rem; margin: 2rem auto; padding: 0 1rem; }}
    pre {{ overflow: auto; padding: 1rem; background: #f1f5f9; }}
  </style>
</head>
<body>
  <main>
    <a href="../index.html">Về trang HFCARE</a>
    <h1>Kiến trúc HFCARE</h1>
    <p>OpenAPI mô tả {operation_count} thao tác. Các sơ đồ bên dưới ở định dạng Mermaid.</p>
    {''.join(diagrams)}
  </main>
</body>
</html>
"""


def build_pages(web_src: Path, openapi_path: Path, arch_md_path: Path, out_dir: Path) -> None:
    # Validate the resolved target before removing a previous generated bundle.
    if any(p.is_symlink() or p.is_junction() for p in (out_dir, *out_dir.parents)):
        raise ValueError("Thư mục build không được đi qua symlink hoặc junction.")
    out_dir = out_dir.resolve()
    if out_dir == Path(out_dir.anchor):
        raise ValueError("Không được dùng thư mục gốc ổ đĩa làm đích build.")
    repo_root = SUBMISSION_ROOT.parents[2]
    protected = (repo_root, web_src, openapi_path, arch_md_path, Path.home())
    if any(out_dir == p.resolve() or out_dir in p.resolve().parents for p in protected):
        raise ValueError("Thư mục build không được chứa mã nguồn hoặc thư mục người dùng.")
    source_dirs = (web_src, openapi_path.parent, arch_md_path.parent, repo_root / ".git")
    if any(out_dir == p.resolve() or p.resolve() in out_dir.parents for p in source_dirs):
        raise ValueError("Thư mục build không được nằm trong nguồn hoặc metadata Git.")
    if not web_src.is_dir():
        raise FileNotFoundError(f"Không tìm thấy thư mục nguồn frontend: {web_src}")
    if not openapi_path.is_file():
        raise FileNotFoundError(f"Không tìm thấy tệp OpenAPI: {openapi_path}")
    architecture = arch_md_path.read_text(encoding="utf-8")

    if out_dir.exists():
        if not out_dir.is_dir():
            raise ValueError("Đích build đã tồn tại nhưng không phải thư mục.")
        if any(out_dir.iterdir()):
            try:
                generated_bundle = (
                    (out_dir / ".nojekyll").is_file()
                    and (out_dir / "config.js").read_text(encoding="utf-8") == STATIC_CONFIG_JS
                    and "HFCARE" in (out_dir / "index.html").read_text(encoding="utf-8")
                )
            except (OSError, UnicodeError):
                generated_bundle = False
            if not generated_bundle:
                raise ValueError("Đích build có dữ liệu khác gói tĩnh HFCARE; từ chối xóa.")
        shutil.rmtree(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "docs").mkdir(parents=True, exist_ok=True)

    # 1. Copy frontend assets
    for name in WEB_ASSETS:
        src_file = web_src / name
        if not src_file.is_file():
            raise FileNotFoundError(f"Thiếu tệp nguồn bắt buộc: {src_file}")
        shutil.copy2(src_file, out_dir / name)

    # Load the browser-only adapter only in the generated offline site.
    index_path = out_dir / "index.html"
    index = index_path.read_text(encoding="utf-8")
    config_tag = '<script src="./config.js"></script>'
    static_tag = '<script src="./static-runtime.js?v=20261201-form-version-label"></script>'
    if index.count(config_tag) != 1:
        raise ValueError("Không tìm thấy thẻ cấu hình frontend trong index.html.")
    index_path.write_text(index.replace(config_tag, f"{config_tag}\n  {static_tag}"), encoding="utf-8", newline="\n")

    # 2. Write static mode config.js & .nojekyll
    (out_dir / "config.js").write_text(STATIC_CONFIG_JS, encoding="utf-8", newline="\n")
    (out_dir / ".nojekyll").write_text("", encoding="utf-8", newline="\n")

    # Read the backend contract only to count operations in the architecture page.
    spec = yaml.safe_load(openapi_path.read_text(encoding="utf-8"))

    operation_count = sum(
        1 for path_item in spec.get("paths", {}).values()
        for method in ("get", "post", "put", "patch", "delete")
        if isinstance(path_item, dict) and isinstance(path_item.get(method), dict)
    )
    (out_dir / "docs" / "index.html").write_text(build_arch_docs_html(architecture, operation_count), encoding="utf-8", newline="\n")

    print(f"[build_pages] Thành công -> {out_dir}")
    print(f"  - Web assets : {len(WEB_ASSETS)} tệp + config.js (mode=static) + .nojekyll")
    print("  - Kiến trúc  : docs/index.html")


def main() -> int:
    parser = argparse.ArgumentParser(description="Build static GitHub Pages bundle for Suy tim MVP.")
    parser.add_argument("--web-src", type=Path, default=DEFAULT_WEB_SRC, help="Thư mục nguồn web")
    parser.add_argument("--openapi", type=Path, default=DEFAULT_OPENAPI, help="Đường dẫn openapi.yaml")
    parser.add_argument("--arch-md", type=Path, default=DEFAULT_ARCH_MD, help="Đường dẫn tài liệu kiến trúc")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT, help="Thư mục đích dist-pages")
    args = parser.parse_args()
    build_pages(args.web_src, args.openapi, args.arch_md, args.out)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
