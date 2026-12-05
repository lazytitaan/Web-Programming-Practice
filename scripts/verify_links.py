#!/usr/bin/env python3
"""Verify practice page links and basic HTML metadata in index.html and index2.html."""

from __future__ import annotations

from html.parser import HTMLParser
from pathlib import Path
import sys
from urllib.parse import unquote, urlsplit


REPO_ROOT = Path(__file__).resolve().parent.parent
EXCLUDED_DIRS = {".git", "node_modules"}


class HtmlMetaAndLinksParser(HTMLParser):
    """Extract <html lang>, <title>, and <a ...> attributes from an HTML file."""

    def __init__(self) -> None:
        super().__init__()
        self.html_lang: str | None = None
        self.in_title = False
        self.title_parts: list[str] = []
        self.links: list[dict[str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        tag_lower = tag.lower()
        attr_map = {k.lower(): (v or "") for k, v in attrs}
        if tag_lower == "html" and self.html_lang is None:
            self.html_lang = attr_map.get("lang")
        elif tag_lower == "title":
            self.in_title = True
        elif tag_lower == "a":
            self.links.append(attr_map)

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() == "title":
            self.in_title = False

    def handle_data(self, data: str) -> None:
        if self.in_title:
            self.title_parts.append(data)

    @property
    def title(self) -> str:
        return "".join(self.title_parts).strip()


def parse_html(path: Path) -> HtmlMetaAndLinksParser:
    parser = HtmlMetaAndLinksParser()
    parser.feed(path.read_text(encoding="utf-8"))
    parser.close()
    return parser


def is_external_href(href: str) -> bool:
    parts = urlsplit(href)
    return parts.scheme.lower() in {"http", "https"}


def resolve_local_href(base_dir: Path, href: str) -> Path | None:
    href_stripped = href.strip()
    if not href_stripped or href_stripped.startswith("#"):
        return None
    parts = urlsplit(href_stripped)
    if parts.scheme:
        return None
    rel_path = unquote(parts.path)
    if not rel_path:
        return None
    return (base_dir / rel_path).resolve()


def collect_practice_html_files(repo_root: Path) -> set[Path]:
    html_files: set[Path] = set()
    for path in repo_root.rglob("*.html"):
        rel_parts = path.relative_to(repo_root).parts
        if any(part in EXCLUDED_DIRS for part in rel_parts):
            continue
        if path.resolve() == (repo_root / "index2.html").resolve():
            continue
        html_files.add(path.resolve())
    return html_files


def verify_repository(repo_root: Path = REPO_ROOT) -> list[str]:
    errors: list[str] = []
    index_path = repo_root / "index.html"
    index2_path = repo_root / "index2.html"

    if not index_path.is_file():
        return [f"필수 파일 없음: {index_path.relative_to(repo_root)}"]
    if not index2_path.is_file():
        return [f"필수 파일 없음: {index2_path.relative_to(repo_root)}"]

    # 1. index.html -> index2.html 연결 확인
    index_parser = parse_html(index_path)
    index_targets = {
        resolved
        for link in index_parser.links
        if (resolved := resolve_local_href(index_path.parent, link.get("href", "")))
        is not None
    }
    if index2_path.resolve() not in index_targets:
        errors.append("index.html에서 index2.html로 연결되는 링크가 없습니다.")

    # 2. index2.html 메타데이터(lang, title) 확인
    index2_parser = parse_html(index2_path)
    if index2_parser.html_lang != "ko":
        errors.append(
            f'index2.html의 <html lang> 값이 "ko"가 아닙니다: {index2_parser.html_lang!r}'
        )
    if not index2_parser.title or index2_parser.title.lower() == "document":
        errors.append(
            f"index2.html의 <title>이 비어 있거나 기본값(Document)입니다: {index2_parser.title!r}"
        )

    # 3. index2.html의 상대 경로 링크 유효성 및 외부 target="_blank" rel 속성 확인
    linked_files: set[Path] = set()
    for link in index2_parser.links:
        href = link.get("href", "").strip()
        if not href:
            errors.append("index2.html에 href가 비어 있는 <a> 태그가 있습니다.")
            continue

        if is_external_href(href):
            if link.get("target", "").strip().lower() == "_blank":
                rel_tokens = {tok.lower() for tok in link.get("rel", "").split()}
                if not {"noopener", "noreferrer"}.issubset(rel_tokens):
                    errors.append(
                        f'외부 target="_blank" 링크에 rel="noopener noreferrer"가 누락되었습니다: {href}'
                    )
            continue

        resolved = resolve_local_href(index2_path.parent, href)
        if resolved is None:
            continue

        try:
            resolved.relative_to(repo_root.resolve())
        except ValueError:
            errors.append(f"저장소 외부를 가리키는 상대 링크입니다: {href}")
            continue

        if not resolved.is_file():
            errors.append(f"존재하지 않는 파일을 가리키는 링크입니다: {href}")
        else:
            linked_files.add(resolved)

    # 4. 모든 실습 HTML 파일이 index2.html에 1회 이상 링크되는지 확인
    expected_files = collect_practice_html_files(repo_root)
    missing_files = sorted(
        path.relative_to(repo_root.resolve()).as_posix()
        for path in expected_files - linked_files
    )
    if missing_files:
        errors.append(
            f"index2.html에서 누락된 실습 HTML 파일 ({len(missing_files)}개): "
            + ", ".join(missing_files)
        )

    return errors


def main() -> int:
    errors = verify_repository(REPO_ROOT)
    if errors:
        print("링크·구조 검증 실패:")
        for err in errors:
            print(f" - {err}")
        return 1

    total_html = len(collect_practice_html_files(REPO_ROOT))
    print(f"링크·구조 검증 통과: 실습 HTML {total_html}개 모두 연결됨, 깨진 링크 없음, lang/title 유효.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
