#!/usr/bin/env python3
"""Load parsed ClinicalTrials.gov staging CSVs into Postgres with psql."""

from __future__ import annotations

import argparse
import os
import pathlib
import subprocess
import tempfile


ROOT = pathlib.Path(__file__).resolve().parents[2]
DEFAULT_STAGING_DIR = ROOT / "data" / "staging" / "clinicaltrials"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--staging-dir",
        default=str(DEFAULT_STAGING_DIR),
        help="Directory containing ctgov_studies.csv and ctgov_locations.csv.",
    )
    parser.add_argument(
        "--dsn",
        default=os.environ.get("DATABASE_URL"),
        help="Postgres DSN. Defaults to DATABASE_URL.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Print the SQL script without executing it.",
    )
    return parser.parse_args()


def build_sql(studies_csv: pathlib.Path, locations_csv: pathlib.Path) -> str:
    studies_path = str(studies_csv.resolve()).replace("'", "''")
    locations_path = str(locations_csv.resolve()).replace("'", "''")

    return f"""
create temporary table tmp_ctgov_studies (
  source_path text,
  nct_id text,
  brief_title text,
  acronym text,
  official_title text,
  overall_status text,
  study_type text,
  phase text,
  enrollment_count integer,
  enrollment_type text,
  sponsor_name text,
  sponsor_class text,
  condition_names text,
  keyword_names text,
  primary_completion_date text,
  study_first_posted_date text,
  last_update_posted_date text,
  location_count integer
);

create temporary table tmp_ctgov_locations (
  source_path text,
  nct_id text,
  facility_name text,
  city text,
  state text,
  zip_code text,
  country text,
  location_status text,
  latitude double precision,
  longitude double precision
);

\\copy tmp_ctgov_studies from '{studies_path}' with (format csv, header true);
\\copy tmp_ctgov_locations from '{locations_path}' with (format csv, header true);

insert into clinspace.stg_ctgov_studies (
  raw_source_id,
  source_path,
  nct_id,
  brief_title,
  acronym,
  official_title,
  overall_status,
  study_type,
  phase,
  enrollment_count,
  enrollment_type,
  sponsor_name,
  sponsor_class,
  condition_names,
  keyword_names,
  primary_completion_date,
  study_first_posted_date,
  last_update_posted_date,
  location_count
)
select
  rs.id,
  s.source_path,
  s.nct_id,
  s.brief_title,
  s.acronym,
  s.official_title,
  s.overall_status,
  s.study_type,
  s.phase,
  s.enrollment_count,
  s.enrollment_type,
  s.sponsor_name,
  s.sponsor_class,
  case when coalesce(s.condition_names, '') = '' then '{{}}'::text[] else string_to_array(s.condition_names, '|') end,
  case when coalesce(s.keyword_names, '') = '' then '{{}}'::text[] else string_to_array(s.keyword_names, '|') end,
  s.primary_completion_date,
  s.study_first_posted_date,
  s.last_update_posted_date,
  s.location_count
from tmp_ctgov_studies s
left join clinspace.raw_sources rs
  on rs.storage_path = s.source_path
on conflict (source_path, nct_id) do update
set raw_source_id = excluded.raw_source_id,
    brief_title = excluded.brief_title,
    acronym = excluded.acronym,
    official_title = excluded.official_title,
    overall_status = excluded.overall_status,
    study_type = excluded.study_type,
    phase = excluded.phase,
    enrollment_count = excluded.enrollment_count,
    enrollment_type = excluded.enrollment_type,
    sponsor_name = excluded.sponsor_name,
    sponsor_class = excluded.sponsor_class,
    condition_names = excluded.condition_names,
    keyword_names = excluded.keyword_names,
    primary_completion_date = excluded.primary_completion_date,
    study_first_posted_date = excluded.study_first_posted_date,
    last_update_posted_date = excluded.last_update_posted_date,
    location_count = excluded.location_count,
    updated_at = now();

delete from clinspace.stg_ctgov_locations
where source_path in (select distinct source_path from tmp_ctgov_locations);

insert into clinspace.stg_ctgov_locations (
  raw_source_id,
  source_path,
  nct_id,
  facility_name,
  city,
  state,
  zip_code,
  country,
  location_status,
  latitude,
  longitude
)
select
  rs.id,
  l.source_path,
  l.nct_id,
  l.facility_name,
  l.city,
  l.state,
  l.zip_code,
  l.country,
  l.location_status,
  l.latitude,
  l.longitude
from tmp_ctgov_locations l
left join clinspace.raw_sources rs
  on rs.storage_path = l.source_path;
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
    staging_dir = pathlib.Path(args.staging_dir).resolve()
    studies_csv = staging_dir / "ctgov_studies.csv"
    locations_csv = staging_dir / "ctgov_locations.csv"

    missing = [str(path) for path in (studies_csv, locations_csv) if not path.exists()]
    if missing:
        raise SystemExit(f"missing staging file(s): {', '.join(missing)}")

    sql_text = build_sql(studies_csv, locations_csv)
    if args.dry_run:
        print(sql_text)
        return 0

    if not args.dsn:
        raise SystemExit("database dsn required via --dsn or DATABASE_URL")

    execute_sql(args.dsn, sql_text)
    print("loaded ClinicalTrials.gov staging CSVs into Postgres")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
