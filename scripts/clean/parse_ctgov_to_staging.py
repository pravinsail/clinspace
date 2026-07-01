#!/usr/bin/env python3
"""Parse ClinicalTrials.gov raw payloads into staging CSV extracts."""

from __future__ import annotations

import argparse
import csv
import json
import pathlib
from typing import Any


ROOT = pathlib.Path(__file__).resolve().parents[2]
DEFAULT_INPUT = ROOT / "data" / "raw" / "clinicaltrials"
DEFAULT_OUTPUT = ROOT / "data" / "staging" / "clinicaltrials"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--input-dir",
        default=str(DEFAULT_INPUT),
        help="Directory containing raw ClinicalTrials.gov JSON payloads.",
    )
    parser.add_argument(
        "--output-dir",
        default=str(DEFAULT_OUTPUT),
        help="Directory where parsed staging CSVs should be written.",
    )
    return parser.parse_args()


def nested_get(payload: dict[str, Any], path: list[str], default: Any = None) -> Any:
    current: Any = payload
    for key in path:
        if not isinstance(current, dict):
            return default
        current = current.get(key)
        if current is None:
            return default
    return current


def join_list(values: Any) -> str:
    if not isinstance(values, list):
        return ""
    return "|".join(str(item) for item in values if item not in (None, ""))


def as_int(value: Any) -> int | None:
    try:
        return int(value) if value is not None else None
    except (TypeError, ValueError):
        return None


def parse_study(study: dict[str, Any], source_path: pathlib.Path) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    protocol = study.get("protocolSection", {})
    identification = protocol.get("identificationModule", {})
    status = protocol.get("statusModule", {})
    design = protocol.get("designModule", {})
    conditions = protocol.get("conditionsModule", {})
    contacts = protocol.get("contactsLocationsModule", {})
    sponsor_module = protocol.get("sponsorCollaboratorsModule", {})

    nct_id = identification.get("nctId")
    if not nct_id:
        raise ValueError(f"{source_path}: study missing protocolSection.identificationModule.nctId")

    enrollment_info = design.get("enrollmentInfo", {})
    lead_sponsor = sponsor_module.get("leadSponsor", {})
    locations = contacts.get("locations", []) if isinstance(contacts.get("locations"), list) else []

    study_row = {
        "source_path": str(source_path.relative_to(ROOT)),
        "nct_id": nct_id,
        "brief_title": identification.get("briefTitle", ""),
        "acronym": identification.get("acronym", ""),
        "official_title": identification.get("officialTitle", ""),
        "overall_status": status.get("overallStatus", ""),
        "study_type": design.get("studyType", ""),
        "phase": join_list(design.get("phases")),
        "enrollment_count": as_int(enrollment_info.get("count")),
        "enrollment_type": enrollment_info.get("type", ""),
        "sponsor_name": lead_sponsor.get("name", ""),
        "sponsor_class": lead_sponsor.get("class", ""),
        "condition_names": join_list(conditions.get("conditions")),
        "keyword_names": join_list(conditions.get("keywords")),
        "primary_completion_date": nested_get(status, ["primaryCompletionDateStruct", "date"], ""),
        "study_first_posted_date": nested_get(status, ["studyFirstPostDateStruct", "date"], ""),
        "last_update_posted_date": nested_get(status, ["lastUpdatePostDateStruct", "date"], ""),
        "location_count": len(locations),
    }

    location_rows: list[dict[str, Any]] = []
    for location in locations:
        facility = location.get("facility", {}) if isinstance(location.get("facility"), dict) else {}
        status_value = location.get("status", "")
        geo = location.get("geoPoint", {}) if isinstance(location.get("geoPoint"), dict) else {}

        location_rows.append(
            {
                "source_path": str(source_path.relative_to(ROOT)),
                "nct_id": nct_id,
                "facility_name": facility.get("name", ""),
                "city": location.get("city", ""),
                "state": location.get("state", ""),
                "zip_code": location.get("zip", ""),
                "country": location.get("country", ""),
                "location_status": status_value,
                "latitude": geo.get("lat", ""),
                "longitude": geo.get("lon", ""),
            }
        )

    return study_row, location_rows


def discover_payloads(input_dir: pathlib.Path) -> list[pathlib.Path]:
    return sorted(path for path in input_dir.glob("*.json") if not path.name.endswith(".meta.json"))


def load_studies(payload: dict[str, Any]) -> list[dict[str, Any]]:
    if isinstance(payload.get("studies"), list):
        return payload["studies"]
    if isinstance(payload.get("study"), dict):
        return [payload["study"]]
    return []


def write_csv(path: pathlib.Path, rows: list[dict[str, Any]], fieldnames: list[str]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames)
        writer.writeheader()
        for row in rows:
            writer.writerow(row)


def main() -> int:
    args = parse_args()
    input_dir = pathlib.Path(args.input_dir).resolve()
    output_dir = pathlib.Path(args.output_dir).resolve()

    payload_paths = discover_payloads(input_dir)
    if not payload_paths:
        print("no ClinicalTrials.gov payloads found")
        return 1

    study_rows: list[dict[str, Any]] = []
    location_rows: list[dict[str, Any]] = []

    for payload_path in payload_paths:
        payload = json.loads(payload_path.read_text(encoding="utf-8"))
        for study in load_studies(payload):
            study_row, parsed_locations = parse_study(study, payload_path)
            study_rows.append(study_row)
            location_rows.extend(parsed_locations)

    write_csv(
        output_dir / "ctgov_studies.csv",
        study_rows,
        [
            "source_path",
            "nct_id",
            "brief_title",
            "acronym",
            "official_title",
            "overall_status",
            "study_type",
            "phase",
            "enrollment_count",
            "enrollment_type",
            "sponsor_name",
            "sponsor_class",
            "condition_names",
            "keyword_names",
            "primary_completion_date",
            "study_first_posted_date",
            "last_update_posted_date",
            "location_count",
        ],
    )
    write_csv(
        output_dir / "ctgov_locations.csv",
        location_rows,
        [
            "source_path",
            "nct_id",
            "facility_name",
            "city",
            "state",
            "zip_code",
            "country",
            "location_status",
            "latitude",
            "longitude",
        ],
    )

    print(f"wrote {len(study_rows)} study row(s)")
    print(f"wrote {len(location_rows)} location row(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
