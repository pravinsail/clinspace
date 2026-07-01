#!/usr/bin/env python3
"""Fetch study records from the ClinicalTrials.gov v2 API and persist raw payloads.

This script is intentionally lightweight:
- no third-party dependencies
- writes immutable raw JSON to data/raw/clinicaltrials/
- emits a sidecar metadata document for later loading into ingestion tables
"""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import pathlib
import sys
import urllib.error
import urllib.parse
import urllib.request


ROOT = pathlib.Path(__file__).resolve().parents[2]
RAW_DIR = ROOT / "data" / "raw" / "clinicaltrials"


def build_url(query: str | None, nct_id: str | None, page_size: int) -> str:
    base = "https://clinicaltrials.gov/api/v2/studies"
    params = {
        "format": "json",
        "pageSize": str(page_size),
    }
    if nct_id:
        params["query.id"] = nct_id
    elif query:
        params["query.term"] = query
    else:
        raise ValueError("either query or nct_id must be provided")

    return f"{base}?{urllib.parse.urlencode(params)}"


def fetch_json(url: str) -> dict:
    request = urllib.request.Request(
        url,
        headers={
            "accept": "application/json",
            "user-agent": "clinspace-dev/0.1"
        },
    )
    with urllib.request.urlopen(request, timeout=60) as response:
        return json.loads(response.read().decode("utf-8"))


def sha256_hex(payload: bytes) -> str:
    return hashlib.sha256(payload).hexdigest()


def write_payload(payload: dict, stem: str) -> tuple[pathlib.Path, pathlib.Path]:
    RAW_DIR.mkdir(parents=True, exist_ok=True)

    raw_bytes = json.dumps(payload, indent=2, sort_keys=True).encode("utf-8")
    payload_hash = sha256_hex(raw_bytes)
    timestamp = dt.datetime.now(dt.timezone.utc).strftime("%Y%m%dT%H%M%SZ")

    json_path = RAW_DIR / f"{timestamp}_{stem}.json"
    meta_path = RAW_DIR / f"{timestamp}_{stem}.meta.json"

    json_path.write_bytes(raw_bytes)

    study_count = len(payload.get("studies", [])) if isinstance(payload.get("studies"), list) else None
    metadata = {
        "source_type": "clinicaltrials_gov_api",
        "source_name": stem,
        "source_uri": "",
        "storage_path": str(json_path.relative_to(ROOT)),
        "content_type": "application/json",
        "payload_hash": payload_hash,
        "record_count_estimate": study_count,
        "schema_preview": {
            "top_level_keys": sorted(payload.keys()),
            "study_keys": sorted(payload["studies"][0].keys()) if study_count else [],
        },
    }
    meta_path.write_text(json.dumps(metadata, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    return json_path, meta_path


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--query", help="Search term to submit to ClinicalTrials.gov")
    parser.add_argument("--nct-id", help="Specific NCT identifier to fetch")
    parser.add_argument("--page-size", type=int, default=20, help="Maximum records to request")
    parser.add_argument(
        "--stem",
        help="Output file stem. Defaults to the NCT id or a slugified query.",
    )
    return parser.parse_args()


def slugify(value: str) -> str:
    cleaned = "".join(ch.lower() if ch.isalnum() else "_" for ch in value.strip())
    return "_".join(filter(None, cleaned.split("_")))[:80] or "clinicaltrials_query"


def main() -> int:
    args = parse_args()
    stem = args.stem or (args.nct_id.lower() if args.nct_id else slugify(args.query or "clinicaltrials"))
    url = build_url(query=args.query, nct_id=args.nct_id, page_size=args.page_size)

    try:
        payload = fetch_json(url)
    except urllib.error.URLError as exc:
        print(f"fetch failed: {exc}", file=sys.stderr)
        return 1

    json_path, meta_path = write_payload(payload, stem)
    print(f"raw payload: {json_path}")
    print(f"metadata: {meta_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
