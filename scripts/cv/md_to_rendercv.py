#!/usr/bin/env python3
"""Convert a markdown CV into RenderCV artifacts and validate the render.

The script supports two source modes:

- Markdown input (`.md` / `.markdown`): parse the markdown CV, write a
  RenderCV-compatible JSON payload, convert it to YAML, and render HTML.
- RenderCV YAML input (`.yaml` / `.yml`): copy or validate an existing
  RenderCV input file and render HTML.

The generated YAML is treated as a derived artifact. The HTML render is the
validation step that confirms the YAML is loadable by RenderCV.
"""

from __future__ import annotations

import argparse
import json
import pathlib
import re
import shutil
import subprocess
import sys
from dataclasses import dataclass, field
from typing import Any


ROOT = pathlib.Path(__file__).resolve().parents[2]
JSON_TO_YAML_SCRIPT = ROOT / "scripts" / "cv" / "json_to_yaml.py"
RENDERCV_CMD = ["uvx", "--from", "rendercv[full]", "rendercv"]
OUTPUT_JSON_NAME = "rendercv-input.json"
OUTPUT_YAML_NAME = "rendercv-input.yaml"
OUTPUT_RENDER_DIR_NAME = "rendercv-output"
OUTPUT_PREVIEW_NAME = "index.html"

HEADING_RE = re.compile(r"^(#{1,6})\s+(.*?)\s*$")
BULLET_RE = re.compile(r"^(?:[-*]|\d+\.)\s+(.*\S)\s*$")
DATE_RANGE_RE = re.compile(r"^(?P<start>.+?)\s+(?:-|–|—|to)\s+(?P<end>.+?)\s*$")
CONTACT_LABEL_RE = re.compile(r"^(?P<label>[A-Za-z][A-Za-z0-9 /+_.-]{0,40}):\s*(?P<value>.+?)\s*$")
ENTRY_SEPARATOR_PATTERNS = [" | ", " @ ", " — ", " – ", " - "]

KNOWN_SECTION_KINDS = {
    "contact",
    "summary",
    "experience",
    "education",
    "projects",
    "skills",
    "languages",
    "publications",
    "certifications",
    "awards",
    "honors",
}

CONTACT_LABEL_ALIASES = {
    "email": "email",
    "e-mail": "email",
    "mail": "email",
    "phone": "phone",
    "mobile": "phone",
    "location": "location",
    "city": "location",
    "website": "website",
    "web": "website",
    "portfolio": "website",
    "linkedin": "linkedin",
    "github": "github",
    "x": "x",
    "twitter": "x",
}

SOCIAL_NETWORK_NAMES = {
    "linkedin": "LinkedIn",
    "github": "GitHub",
    "x": "X",
}


class PipelineError(RuntimeError):
    """Raised when markdown parsing or RenderCV validation fails."""


@dataclass
class ValidationReport:
    warnings: list[str] = field(default_factory=list)

    def warn(self, message: str) -> None:
        self.warnings.append(message)


@dataclass
class MarkdownEntry:
    heading: str
    body_lines: list[str] = field(default_factory=list)


@dataclass
class MarkdownSection:
    title: str
    body_lines: list[str] = field(default_factory=list)
    entries: list[MarkdownEntry] = field(default_factory=list)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "input",
        help="Path to a markdown CV (.md/.markdown) or an existing RenderCV YAML file (.yaml/.yml).",
    )
    parser.add_argument(
        "--output-dir",
        help="Directory where derived files and render artifacts should be written. Defaults to <input-dir>/rendercv.",
    )
    parser.add_argument(
        "--no-render",
        action="store_true",
        help="Stop after generating the YAML input. Useful when you only want the intermediate artifacts.",
    )
    return parser.parse_args()


def normalize_spaces(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def normalize_date_token(value: str) -> str:
    token = normalize_spaces(value)
    if token.lower() in {"present", "current", "now"}:
        return "present"
    return token


def normalize_phone_number(value: str) -> str | None:
    cleaned = normalize_spaces(value)
    cleaned = re.sub(r"[()\-.\s]", "", cleaned)
    if cleaned.startswith("00"):
        cleaned = "+" + cleaned[2:]
    if cleaned.startswith("+"):
        digits = cleaned[1:]
        if digits.isdigit() and len(digits) >= 10:
            return cleaned
        return None
    if cleaned.isdigit() and len(cleaned) >= 10:
        return f"+{cleaned}"
    return None


def is_heading(line: str) -> re.Match[str] | None:
    return HEADING_RE.match(line)


def is_bullet(line: str) -> re.Match[str] | None:
    return BULLET_RE.match(line)


def split_contact_line(text: str) -> tuple[str, str] | None:
    match = CONTACT_LABEL_RE.match(text)
    if not match:
        return None
    return match.group("label").strip(), match.group("value").strip()


def classify_section(title: str) -> str:
    normalized = normalize_spaces(title).lower()
    normalized = normalized.replace("&", "and")

    if normalized in {"contact", "contact info", "contacts", "header"}:
        return "contact"
    if normalized in {"summary", "profile", "overview", "about", "bio"}:
        return "summary"
    if "experience" in normalized or normalized in {"employment", "work history", "career history"}:
        return "experience"
    if "education" in normalized or normalized in {"academics", "academic background"}:
        return "education"
    if "project" in normalized:
        return "projects"
    if "skill" in normalized:
        return "skills"
    if "language" in normalized:
        return "languages"
    if "publication" in normalized:
        return "publications"
    if "certification" in normalized or "certificate" in normalized:
        return "certifications"
    if "award" in normalized:
        return "awards"
    if "honor" in normalized:
        return "honors"
    return "section"


def parse_markdown(text: str) -> tuple[str, str, list[tuple[str, str]], list[MarkdownSection]]:
    name = ""
    headline_lines: list[str] = []
    contact_lines: list[tuple[str, str]] = []
    sections: list[MarkdownSection] = []
    current_section: MarkdownSection | None = None
    current_entry: MarkdownEntry | None = None
    prelude_closed = False

    def flush_entry() -> None:
        nonlocal current_entry
        current_entry = None

    for raw_line in text.splitlines():
        line = raw_line.rstrip()
        stripped = line.strip()

        heading = is_heading(stripped)
        if heading:
            level = len(heading.group(1))
            heading_text = normalize_spaces(heading.group(2))
            if level == 1 and not name:
                name = heading_text
                continue
            if level == 2:
                flush_entry()
                current_section = MarkdownSection(title=heading_text)
                sections.append(current_section)
                prelude_closed = True
                continue
            if level in {3, 4}:
                if current_section is None:
                    raise PipelineError(f"entry heading {heading_text!r} appears before any section heading")
                current_entry = MarkdownEntry(heading=heading_text)
                current_section.entries.append(current_entry)
                continue

        if not stripped:
            if current_entry is not None:
                current_entry.body_lines.append("")
            elif current_section is not None:
                current_section.body_lines.append("")
            elif not prelude_closed:
                headline_lines.append("")
            continue

        if current_entry is not None:
            current_entry.body_lines.append(stripped)
            continue

        if current_section is not None:
            current_section.body_lines.append(stripped)
            continue

        if not prelude_closed:
            bullet = is_bullet(stripped)
            if bullet:
                contact = split_contact_line(bullet.group(1))
                if contact:
                    contact_lines.append(contact)
                continue
            contact = split_contact_line(stripped)
            if contact:
                contact_lines.append(contact)
            else:
                headline_lines.append(stripped)
            continue

        raise PipelineError(f"content found outside a section: {stripped!r}")

    if not name:
        raise PipelineError("the markdown CV must start with an H1 name heading")

    headline = normalize_spaces(" ".join(part for part in headline_lines if part).strip())
    return name, headline, contact_lines, sections


def parse_metadata_value(label: str, value: str, entry: dict[str, Any], report: ValidationReport) -> bool:
    label_norm = normalize_spaces(label).lower()
    value = normalize_spaces(value)

    if label_norm == "location":
        entry["location"] = value
        return True
    if label_norm in {"company", "employer"}:
        entry["company"] = value
        return True
    if label_norm in {"position", "title", "role"}:
        entry["position"] = value
        return True
    if label_norm == "institution":
        entry["institution"] = value
        return True
    if label_norm == "area":
        entry["area"] = value
        return True
    if label_norm == "degree":
        entry["degree"] = value
        return True
    if label_norm in {"website", "url", "link"}:
        entry["url"] = value
        return True
    if label_norm == "doi":
        entry["doi"] = value
        return True
    if label_norm == "journal":
        entry["journal"] = value
        return True
    if label_norm in {"summary", "description"}:
        entry.setdefault("summary", "")
        entry["summary"] = normalize_spaces(f"{entry['summary']} {value}".strip())
        return True
    if label_norm in {"date", "dates", "period"}:
        match = DATE_RANGE_RE.match(value)
        if match:
            entry["start_date"] = normalize_date_token(match.group("start"))
            entry["end_date"] = normalize_date_token(match.group("end"))
        else:
            entry["date"] = normalize_date_token(value)
        return True
    if label_norm == "start":
        entry["start_date"] = normalize_date_token(value)
        return True
    if label_norm == "end":
        entry["end_date"] = normalize_date_token(value)
        return True
    if label_norm in {"authors", "author"}:
        entry["authors"] = [part.strip() for part in re.split(r"[;,]", value) if part.strip()]
        return True

    report.warn(f"ignored unrecognized metadata label {label!r}")
    return False


def split_entry_heading(kind: str, heading: str, report: ValidationReport) -> dict[str, str]:
    text = normalize_spaces(heading)
    if not text:
        return {}

    for separator in ENTRY_SEPARATOR_PATTERNS:
        if separator in text:
            left, right = [part.strip() for part in text.split(separator, 1)]
            if kind == "experience":
                if separator == " @ ":
                    return {"position": left, "company": right}
                return {"company": left, "position": right}
            if kind == "education":
                return {"institution": left, "degree": right}
            if kind == "projects":
                return {"name": left, "summary": right}
            if kind == "publications":
                return {"title": left, "summary": right}
            return {"title": left, "summary": right}

    if kind == "experience":
        return {"company": text}
    if kind == "education":
        return {"institution": text}
    if kind == "projects":
        return {"name": text}
    if kind == "publications":
        return {"title": text}
    if kind == "skills":
        return {"label": text}

    report.warn(f"unable to split heading {heading!r} for section kind {kind!r}")
    return {"title": text}


def blocks_from_lines(lines: list[str]) -> list[tuple[str, str]]:
    blocks: list[tuple[str, str]] = []
    paragraph_lines: list[str] = []

    def flush_paragraph() -> None:
        if paragraph_lines:
            blocks.append(("paragraph", normalize_spaces(" ".join(paragraph_lines))))
            paragraph_lines.clear()

    for line in lines:
        stripped = line.strip()
        if not stripped:
            flush_paragraph()
            continue
        bullet = is_bullet(stripped)
        if bullet:
            flush_paragraph()
            blocks.append(("bullet", normalize_spaces(bullet.group(1))))
            continue
        paragraph_lines.append(stripped)

    flush_paragraph()
    return blocks


def transform_contact_lines(contact_lines: list[tuple[str, str]], cv: dict[str, Any], report: ValidationReport) -> None:
    for label, value in contact_lines:
        key = CONTACT_LABEL_ALIASES.get(normalize_spaces(label).lower())
        if key == "email":
            cv["email"] = value
        elif key == "phone":
            normalized_phone = normalize_phone_number(value)
            if normalized_phone:
                cv["phone"] = normalized_phone
            else:
                report.warn(f"ignored phone number that did not look valid: {value!r}")
        elif key == "location":
            cv["location"] = value
        elif key == "website":
            cv["website"] = value
        elif key in {"linkedin", "github", "x"}:
            username = value.rstrip("/").split("/")[-1] if value else ""
            if username:
                social_networks = cv.setdefault("social_networks", [])
                social_networks.append({"network": SOCIAL_NETWORK_NAMES[key], "username": username})
            else:
                report.warn(f"could not extract a username from contact line {label!r}: {value!r}")
        else:
            report.warn(f"ignored contact field {label!r}")


def transform_entry(kind: str, entry: MarkdownEntry, report: ValidationReport) -> dict[str, Any]:
    payload: dict[str, Any] = split_entry_heading(kind, entry.heading, report)
    blocks = blocks_from_lines(entry.body_lines)
    summary_lines: list[str] = []
    highlights: list[str] = []

    if kind in {"skills", "languages", "awards", "honors", "certifications"}:
        bullet_parts = [entry.heading]
        for block_type, text in blocks:
            contact_line = split_contact_line(text)
            if contact_line:
                if parse_metadata_value(contact_line[0], contact_line[1], payload, report):
                    continue
            if text:
                bullet_parts.append(text)
        return {"bullet": normalize_spaces(": ".join([bullet_parts[0], " ".join(bullet_parts[1:])]).rstrip(": "))}

    for block_type, text in blocks:
        contact_line = split_contact_line(text)
        if contact_line:
            if parse_metadata_value(contact_line[0], contact_line[1], payload, report):
                continue

        if block_type == "bullet":
            meta = split_contact_line(text)
            if meta:
                if parse_metadata_value(meta[0], meta[1], payload, report):
                    continue
            highlights.append(text)
            continue

        meta = split_contact_line(text)
        if meta:
            if parse_metadata_value(meta[0], meta[1], payload, report):
                continue
        summary_lines.append(text)

    if summary_lines:
        payload["summary"] = normalize_spaces(" ".join(summary_lines))
    if highlights:
        payload["highlights"] = highlights

    if kind == "experience":
        payload.setdefault("company", normalize_spaces(entry.heading))
    elif kind == "education":
        payload.setdefault("institution", normalize_spaces(entry.heading))
    elif kind == "projects":
        payload.setdefault("name", normalize_spaces(entry.heading))
    elif kind == "publications":
        payload.setdefault("title", normalize_spaces(entry.heading))

    if kind == "experience":
        payload.setdefault("position", "")
        payload.setdefault("location", "")
    if kind == "education":
        payload.setdefault("degree", "")
        payload.setdefault("area", "")
        payload.setdefault("location", "")
    if kind == "projects":
        payload.setdefault("location", "")

    if kind == "publications":
        payload.setdefault("authors", [])

    return payload


def transform_section(section: MarkdownSection, report: ValidationReport) -> tuple[str, list[Any]] | None:
    kind = classify_section(section.title)
    if kind == "contact":
        return None

    items: list[Any] = []
    if section.entries:
        for entry in section.entries:
            items.append(transform_entry(kind, entry, report))
    else:
        for block_type, text in blocks_from_lines(section.body_lines):
            if not text:
                continue
            if kind == "skills":
                items.append({"bullet": text})
            elif kind in {"awards", "honors", "certifications", "languages"}:
                items.append({"bullet": text})
            else:
                items.append(text)

    items = [item for item in items if item not in ({}, [], "", None)]
    if not items:
        return None
    return section.title, items


def build_rendercv_payload(name: str, headline: str, contact_lines: list[tuple[str, str]], sections: list[MarkdownSection]) -> tuple[dict[str, Any], ValidationReport]:
    report = ValidationReport()
    cv: dict[str, Any] = {
        "name": name,
        "sections": {},
    }

    if headline:
        cv["headline"] = headline

    transform_contact_lines(contact_lines, cv, report)

    for section in sections:
        if classify_section(section.title) == "contact":
            contact_items: list[tuple[str, str]] = []
            for block_type, text in blocks_from_lines(section.body_lines):
                if block_type != "bullet":
                    contact_line = split_contact_line(text)
                    if contact_line:
                        contact_items.append(contact_line)
                    continue
                contact_line = split_contact_line(text)
                if contact_line:
                    contact_items.append(contact_line)
            transform_contact_lines(contact_items, cv, report)
            continue

        transformed = transform_section(section, report)
        if transformed is not None:
            section_title, items = transformed
            cv["sections"][section_title] = items

    if not cv["sections"]:
        raise PipelineError("no renderable sections were found in the markdown CV")

    payload = {"cv": cv, "design": {"theme": "classic"}}
    return payload, report


def write_text(path: pathlib.Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text.rstrip() + "\n", encoding="utf-8")


def write_json(path: pathlib.Path, payload: dict[str, Any]) -> None:
    write_text(path, json.dumps(payload, ensure_ascii=False, indent=2))


def run_json_to_yaml(input_json: pathlib.Path, output_yaml: pathlib.Path) -> None:
    cmd = [sys.executable, str(JSON_TO_YAML_SCRIPT), str(input_json), "--output", str(output_yaml)]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.stdout:
        sys.stdout.write(result.stdout)
    if result.stderr:
        sys.stderr.write(result.stderr)
    if result.returncode != 0:
        raise PipelineError(f"JSON to YAML conversion failed for {input_json}")


def run_rendercv(input_yaml: pathlib.Path, output_dir: pathlib.Path) -> pathlib.Path:
    output_dir.mkdir(parents=True, exist_ok=True)
    cmd = [
        *RENDERCV_CMD,
        "render",
        str(input_yaml),
        "--output-folder",
        str(output_dir),
        "--dont-generate-pdf",
        "--dont-generate-png",
        "--dont-generate-typst",
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.stdout:
        sys.stdout.write(result.stdout)
    if result.stderr:
        sys.stderr.write(result.stderr)
    if result.returncode != 0:
        raise PipelineError(
            "RenderCV failed to render the YAML input. "
            "Check the generated YAML and the RenderCV diagnostics above."
        )

    html_candidates = sorted(
        path for path in output_dir.glob("*.html") if path.is_file() and path.name != OUTPUT_PREVIEW_NAME
    )
    if not html_candidates:
        raise PipelineError(f"RenderCV finished without producing an HTML file in {output_dir}")
    return html_candidates[0]


def build_output_dir(input_path: pathlib.Path, arg_output_dir: str | None) -> pathlib.Path:
    if arg_output_dir:
        return pathlib.Path(arg_output_dir).expanduser().resolve()
    return input_path.parent / "rendercv"


def ensure_known_input(input_path: pathlib.Path) -> None:
    if input_path.suffix.lower() not in {".md", ".markdown", ".yaml", ".yml", ".json"}:
        raise PipelineError(
            f"unsupported input type: {input_path.suffix!r}. Use markdown, YAML, or JSON."
        )


def main() -> int:
    args = parse_args()
    input_path = pathlib.Path(args.input).expanduser().resolve()
    if not input_path.exists():
        raise SystemExit(f"input file not found: {input_path}")

    ensure_known_input(input_path)
    output_dir = build_output_dir(input_path, args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    render_output_dir = output_dir / OUTPUT_RENDER_DIR_NAME
    render_output_dir.mkdir(parents=True, exist_ok=True)

    input_json = output_dir / OUTPUT_JSON_NAME
    input_yaml = output_dir / OUTPUT_YAML_NAME
    preview_html = output_dir / OUTPUT_PREVIEW_NAME

    if input_path.suffix.lower() in {".md", ".markdown"}:
        name, headline, contact_lines, sections = parse_markdown(input_path.read_text(encoding="utf-8"))
        payload, report = build_rendercv_payload(name, headline, contact_lines, sections)
        write_json(input_json, payload)
        run_json_to_yaml(input_json, input_yaml)
    elif input_path.suffix.lower() == ".json":
        try:
            payload = json.loads(input_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            raise PipelineError(f"invalid JSON in {input_path}: {exc}") from exc
        write_json(input_json, payload)
        run_json_to_yaml(input_json, input_yaml)
        report = ValidationReport()
    else:
        shutil.copyfile(input_path, input_yaml)
        report = ValidationReport()

    if report.warnings:
        for warning in report.warnings:
            print(f"warning: {warning}", file=sys.stderr)

    if args.no_render:
        print(f"wrote {input_json}")
        print(f"wrote {input_yaml}")
        return 0

    html_path = run_rendercv(input_yaml, render_output_dir)
    shutil.copyfile(html_path, preview_html)

    if not preview_html.exists() or preview_html.stat().st_size == 0:
        raise PipelineError(f"RenderCV preview file was not created: {preview_html}")

    print(f"wrote {input_json}")
    print(f"wrote {input_yaml}")
    print(f"rendered {html_path}")
    print(f"preview {preview_html}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
