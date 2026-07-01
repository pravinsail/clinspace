#!/usr/bin/env python3
"""Load raw source metadata sidecars into the ClinSpace ingestion tables.

The script expects `psql` to be available and a database DSN to be provided
through `--dsn` or the `DATABASE_URL` environment variable.
"""

from __future__ import annotations

import argparse
import json
import os
import pathlib
import subprocess
import sys
import tempfile
from typing import Any


ROOT = pathlib.Path(__file__).resolve().parents[2]
DEFAULT_META_ROOT = ROOT / "data" / "raw"

REQUIRED_KEYS = {
    "source_name",
    "source_type",
    "storage_path",
    "content_type",
    "schema_preview",
}


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--meta-root",
        default=str(DEFAULT_META_ROOT),
        help="Directory to scan for *.meta.json files.",
    )
    parser.add_argument(
        "--meta-file",
        action="append",
        default=[],
        help="Specific metadata file(s) to load. Can be provided multiple times.",
    )
    parser.add_argument(
        "--created-by",
        default="local_loader",
        help="Value to record in ingestion_jobs.created_by.",
    )
    parser.add_argument(
        "--dsn",
        default=os.environ.get("DATABASE_URL"),
        help="Postgres DSN. Defaults to DATABASE_URL.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Print planned files and generated SQL without executing it.",
    )
    return parser.parse_args()


def sql_literal(value: Any) -> str:
    if value is None:
        return "null"
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, (int, float)):
        return str(value)

    text = json.dumps(value, sort_keys=True) if isinstance(value, (dict, list)) else str(value)
    return "'" + text.replace("\\", "\\\\").replace("'", "''") + "'"


def json_literal(value: Any) -> str:
    return f"{sql_literal(value)}::jsonb"


def find_meta_files(meta_root: pathlib.Path, explicit: list[str]) -> list[pathlib.Path]:
    files = [pathlib.Path(item).resolve() for item in explicit]
    if files:
        return sorted(files)
    return sorted(meta_root.rglob("*.meta.json"))


def validate_metadata(path: pathlib.Path, payload: dict[str, Any]) -> None:
    missing = sorted(REQUIRED_KEYS - payload.keys())
    if missing:
        raise ValueError(f"{path}: missing required keys: {', '.join(missing)}")

    source_path = ROOT / payload["storage_path"]
    if not source_path.exists():
        raise ValueError(f"{path}: referenced storage_path does not exist: {source_path}")


def build_statement(meta: dict[str, Any], created_by: str) -> str:
    source_name = sql_literal(meta["source_name"])
    source_type = sql_literal(meta["source_type"])
    storage_path = sql_literal(meta["storage_path"])
    content_type = sql_literal(meta["content_type"])
    payload_hash = sql_literal(meta.get("payload_hash"))
    record_count_estimate = sql_literal(meta.get("record_count_estimate"))
    source_uri = sql_literal(meta.get("source_uri"))
    schema_preview = json_literal(meta["schema_preview"])
    metadata_json = json_literal(meta)
    created_by_lit = sql_literal(created_by)

    return f"""
with existing_source as (
  select id, ingestion_job_id
  from clinspace.raw_sources
  where storage_path = {storage_path}
),
inserted_job as (
  insert into clinspace.ingestion_jobs (
    source_type,
    status,
    source_uri,
    source_name,
    created_by,
    row_count,
    completed_at,
    metadata
  )
  select
    {source_type}::clinspace.ingestion_source_type,
    'loaded'::clinspace.ingestion_job_status,
    {source_uri},
    {source_name},
    {created_by_lit},
    {record_count_estimate},
    now(),
    {metadata_json}
  where not exists (select 1 from existing_source)
  returning id
),
target_job as (
  select id from inserted_job
  union all
  select ingestion_job_id as id from existing_source
),
upserted_source as (
  insert into clinspace.raw_sources (
    ingestion_job_id,
    source_name,
    source_type,
    content_type,
    storage_path,
    payload_hash,
    record_count_estimate,
    schema_preview
  )
  select
    target_job.id,
    {source_name},
    {source_type}::clinspace.ingestion_source_type,
    {content_type},
    {storage_path},
    {payload_hash},
    {record_count_estimate},
    {schema_preview}
  from target_job
  on conflict (storage_path) do update
    set source_name = excluded.source_name,
        source_type = excluded.source_type,
        content_type = excluded.content_type,
        payload_hash = excluded.payload_hash,
        record_count_estimate = excluded.record_count_estimate,
        schema_preview = excluded.schema_preview,
        updated_at = now()
  returning ingestion_job_id
)
update clinspace.ingestion_jobs
set status = 'loaded'::clinspace.ingestion_job_status,
    source_uri = coalesce(source_uri, {source_uri}),
    row_count = coalesce(row_count, {record_count_estimate}),
    completed_at = coalesce(completed_at, now()),
    metadata = metadata || {metadata_json}
where id in (select ingestion_job_id from upserted_source);
""".strip()


def execute_sql(dsn: str, sql_text: str) -> None:
    with tempfile.NamedTemporaryFile("w", suffix=".sql", delete=False) as handle:
        handle.write("begin;\n")
        handle.write(sql_text)
        handle.write("\ncommit;\n")
        temp_path = handle.name

    try:
        subprocess.run(
            ["psql", dsn, "-v", "ON_ERROR_STOP=1", "-f", temp_path],
            check=True,
        )
    finally:
        pathlib.Path(temp_path).unlink(missing_ok=True)


def main() -> int:
    args = parse_args()
    meta_root = pathlib.Path(args.meta_root).resolve()
    meta_files = find_meta_files(meta_root, args.meta_file)

    if not meta_files:
        print("no metadata files found", file=sys.stderr)
        return 1

    statements: list[str] = []
    for meta_path in meta_files:
        payload = json.loads(meta_path.read_text(encoding="utf-8"))
        validate_metadata(meta_path, payload)
        statements.append(build_statement(payload, args.created_by))

    if args.dry_run:
        print("metadata files:")
        for meta_path in meta_files:
            print(f"- {meta_path}")
        print("\n-- generated sql --")
        print("\n\n".join(statements))
        return 0

    if not args.dsn:
        print("database dsn required via --dsn or DATABASE_URL", file=sys.stderr)
        return 1

    execute_sql(args.dsn, "\n\n".join(statements))
    print(f"loaded {len(meta_files)} metadata file(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
