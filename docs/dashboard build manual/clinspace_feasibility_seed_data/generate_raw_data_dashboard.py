from __future__ import annotations

import csv
import json
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent
OUTPUT_PATH = BASE_DIR / "raw_data_dashboard.html"


def read_csv(path: Path) -> tuple[list[str], list[dict[str, str]]]:
    with path.open(newline="", encoding="utf-8") as handle:
        reader = csv.DictReader(handle)
        rows = list(reader)
        return reader.fieldnames or [], rows


def read_json(path: Path):
    with path.open(encoding="utf-8") as handle:
        return json.load(handle)


def to_float(value: str | None) -> float | None:
    if value in (None, ""):
        return None
    try:
        return float(value)
    except ValueError:
        return None


def to_int(value: str | None) -> int | None:
    numeric = to_float(value)
    return None if numeric is None else int(numeric)


def short_rows(rows: list[dict[str, str]], limit: int = 5) -> list[dict[str, str]]:
    return rows[:limit]


def sort_rows(rows: list[dict[str, str]], key: str, reverse: bool = True) -> list[dict[str, str]]:
    return sorted(rows, key=lambda row: to_float(row.get(key)) or 0.0, reverse=reverse)


def build_catalog() -> dict[str, dict]:
    catalog: dict[str, dict] = {}
    for path in sorted(BASE_DIR.rglob("*")):
        if not path.is_file():
            continue
        if path.name in {"raw_data_dashboard.html", Path(__file__).name, ".DS_Store"}:
            continue
        relative = path.relative_to(BASE_DIR).as_posix()
        if path.suffix == ".csv":
            columns, rows = read_csv(path)
            catalog[relative] = {
                "type": "csv",
                "columns": columns,
                "rowCount": len(rows),
                "preview": short_rows(rows),
                "path": str(path),
                "fileUri": path.as_uri(),
            }
        elif path.suffix == ".json":
            payload = read_json(path)
            preview = payload
            if isinstance(payload, dict):
                preview = dict(list(payload.items())[:6])
            catalog[relative] = {
                "type": "json",
                "rowCount": len(payload) if isinstance(payload, list) else None,
                "preview": preview,
                "path": str(path),
                "fileUri": path.as_uri(),
            }
    return catalog


def group_by(rows: list[dict[str, str]], key: str) -> dict[str, list[dict[str, str]]]:
    grouped: dict[str, list[dict[str, str]]] = defaultdict(list)
    for row in rows:
        grouped[row.get(key, "")].append(row)
    return dict(grouped)


def build_dataset() -> dict:
    studies_columns, studies = read_csv(BASE_DIR / "01_public_trial_seed" / "studies.csv")
    scores_columns, feasibility_scores = read_csv(BASE_DIR / "05_controls" / "feasibility_scores.csv")
    blockers_columns, blockers = read_csv(BASE_DIR / "05_controls" / "blockers.csv")
    approvals_columns, approvals = read_csv(BASE_DIR / "05_controls" / "approvals.csv")
    handoff_columns, handoffs = read_csv(BASE_DIR / "05_controls" / "handoff_readiness.csv")
    evidence_columns, evidence = read_csv(BASE_DIR / "05_controls" / "evidence_register.csv")
    countries_columns, country_feasibility = read_csv(BASE_DIR / "02_program_feasibility" / "country_feasibility.csv")
    protocol_columns, protocol_assessments = read_csv(BASE_DIR / "03_protocol_feasibility" / "protocol_assessment.csv")
    doc_columns, document_readiness = read_csv(BASE_DIR / "03_protocol_feasibility" / "document_package_readiness.csv")
    sites_columns, sites = read_csv(BASE_DIR / "04_site_feasibility" / "sites.csv")
    patient_pool_columns, site_patient_pool = read_csv(BASE_DIR / "04_site_feasibility" / "site_patient_pool.csv")
    startup_columns, site_startup = read_csv(BASE_DIR / "04_site_feasibility" / "site_startup_readiness.csv")
    quality_columns, site_quality = read_csv(BASE_DIR / "04_site_feasibility" / "site_quality_history.csv")
    financial_columns, site_financial = read_csv(BASE_DIR / "04_site_feasibility" / "site_financial_contracting.csv")
    qualification_columns, site_qualification = read_csv(BASE_DIR / "04_site_feasibility" / "site_qualification_validation.csv")

    study_rows = {row["study_id"]: row for row in studies}
    study_scores = {row["study_id"]: row for row in feasibility_scores if row["scope_type"] == "study"}
    site_scores_by_study = group_by([row for row in feasibility_scores if row["scope_type"] == "site"], "study_id")
    blockers_by_study = group_by(blockers, "study_id")
    approvals_by_study = group_by(approvals, "study_id")
    handoffs_by_study = group_by(handoffs, "study_id")
    evidence_by_study = group_by(evidence, "study_id")
    countries_by_study = group_by(country_feasibility, "study_id")
    protocol_by_study = {row["study_id"]: row for row in protocol_assessments}
    docs_by_study = group_by(document_readiness, "study_id")
    sites_by_study = group_by(sites, "study_id")
    patient_pool_by_site = {row["site_id"]: row for row in site_patient_pool}
    startup_by_site = {row["site_id"]: row for row in site_startup}
    quality_by_site = {row["site_id"]: row for row in site_quality}
    financial_by_site = {row["site_id"]: row for row in site_financial}
    qualification_by_site = {row["site_id"]: row for row in site_qualification}

    study_summaries = []
    site_tables: dict[str, list[dict]] = {}

    for study in studies:
        study_id = study["study_id"]
        score_row = study_scores.get(study_id, {})
        protocol_row = protocol_by_study.get(study_id, {})
        country_rows = sort_rows(countries_by_study.get(study_id, []), "country_feasibility_score")
        site_score_rows = sort_rows(site_scores_by_study.get(study_id, []), "overall_feasibility_score_mock")
        blocker_rows = blockers_by_study.get(study_id, [])
        open_blockers = [row for row in blocker_rows if row.get("blocker_status") != "closed"]
        high_open_blockers = [row for row in open_blockers if row.get("severity") == "high"]
        evidence_rows = evidence_by_study.get(study_id, [])
        approval_rows = approvals_by_study.get(study_id, [])
        handoff_rows = handoffs_by_study.get(study_id, [])
        doc_rows = docs_by_study.get(study_id, [])
        study_sites = sites_by_study.get(study_id, [])

        country_average = None
        if country_rows:
            scores = [to_float(row.get("country_feasibility_score")) for row in country_rows]
            country_average = round(sum(score for score in scores if score is not None) / len(country_rows), 1)

        current_evidence = sum(1 for row in evidence_rows if row.get("freshness_status_mock") == "current")
        verified_evidence = sum(1 for row in evidence_rows if row.get("verified_by_role_mock"))
        transferred_handoffs = sum(1 for row in handoff_rows if row.get("handoff_status_mock") == "transferred")
        top_country = country_rows[0] if country_rows else None

        enriched_sites = []
        site_score_lookup = {row["scope_id"]: row for row in site_score_rows}
        blockers_by_scope = group_by(blocker_rows, "scope_id")
        for site_row in study_sites:
            site_id = site_row["site_id"]
            patient = patient_pool_by_site.get(site_id, {})
            startup = startup_by_site.get(site_id, {})
            quality = quality_by_site.get(site_id, {})
            financial = financial_by_site.get(site_id, {})
            qualification = qualification_by_site.get(site_id, {})
            score = site_score_lookup.get(site_id, {})
            site_blockers = [row for row in blockers_by_scope.get(site_id, []) if row.get("blocker_status") != "closed"]
            enriched_sites.append(
                {
                    "siteId": site_id,
                    "siteName": site_row.get("site_name_mock"),
                    "countryCode": site_row.get("country_code"),
                    "siteType": site_row.get("site_type_mock"),
                    "overallScore": to_float(score.get("overall_feasibility_score_mock")),
                    "confidenceScore": to_float(score.get("confidence_score_mock")),
                    "recommendation": score.get("selected_status_recommendation"),
                    "scoreBand": score.get("score_band"),
                    "topDriver": score.get("top_score_driver"),
                    "forecastMonthlyEnrollment": to_float(patient.get("forecast_monthly_enrollment_rate_mock")),
                    "requiredMonthlyEnrollment": to_float(patient.get("required_monthly_enrollment_rate_mock")),
                    "enrollmentRatio": to_float(patient.get("recruitment_feasibility_ratio_mock")),
                    "patientEvidenceType": patient.get("patient_pool_evidence_type_mock"),
                    "patientEvidenceConfidence": to_int(patient.get("patient_pool_evidence_confidence_score_mock")),
                    "startupScore": to_int(startup.get("startup_readiness_score_mock")),
                    "qualityScore": to_int(quality.get("historical_quality_score_mock")),
                    "financialScore": to_int(financial.get("financial_contracting_feasibility_score_mock")),
                    "qualificationScore": to_int(qualification.get("qualification_validation_score_mock")),
                    "openBlockers": len(site_blockers),
                }
            )

        enriched_sites = sorted(enriched_sites, key=lambda row: row.get("overallScore") or 0.0, reverse=True)
        site_tables[study_id] = enriched_sites

        selected_or_backup = sum(
            1
            for row in enriched_sites
            if row.get("recommendation") in {"selected", "backup", "proceed_with_mitigation"}
        )
        blocker_status_counts = Counter(row.get("blocker_status", "unknown") for row in blocker_rows)

        study_summaries.append(
            {
                "studyId": study_id,
                "programId": score_row.get("program_id"),
                "nctId": study.get("nct_id"),
                "studyShortName": study.get("study_short_name"),
                "indication": study.get("indication"),
                "phase": study.get("phase"),
                "studyType": study.get("study_type"),
                "targetEnrollment": to_int(study.get("target_enrollment_public_or_mock")),
                "overallScore": to_float(score_row.get("overall_feasibility_score_mock")),
                "confidenceScore": to_float(score_row.get("confidence_score_mock")),
                "scoreBand": score_row.get("score_band"),
                "recommendation": score_row.get("selected_status_recommendation"),
                "topScoreDriver": score_row.get("top_score_driver"),
                "protocolScore": to_float(protocol_row.get("overall_protocol_feasibility_score_mock")),
                "protocolComplexity": to_int(protocol_row.get("protocol_complexity_score_mock")),
                "documentReadinessScore": to_int(protocol_row.get("document_package_readiness_score_mock")),
                "operationalReadinessScore": to_int(protocol_row.get("operational_model_readiness_score_mock")),
                "countryAverageScore": country_average,
                "countryCount": len(country_rows),
                "topCountry": top_country,
                "openBlockers": len(open_blockers),
                "highOpenBlockers": len(high_open_blockers),
                "blockerStatusCounts": dict(blocker_status_counts),
                "evidenceCount": len(evidence_rows),
                "currentEvidenceCount": current_evidence,
                "verifiedEvidenceCount": verified_evidence,
                "approval": approval_rows[0] if approval_rows else None,
                "handoffCount": len(handoff_rows),
                "handoffTransferredCount": transferred_handoffs,
                "siteCount": len(enriched_sites),
                "shortlistedSiteCount": selected_or_backup,
                "countries": country_rows[:8],
                "siteTable": enriched_sites[:15],
                "blockers": open_blockers[:12],
                "documents": doc_rows[:12],
            }
        )

    study_summaries.sort(key=lambda row: row.get("overallScore") or 0.0, reverse=True)

    return {
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
        "studies": study_summaries,
        "rawTables": build_catalog(),
        "siteTables": site_tables,
        "tableColumns": {
            "studies": studies_columns,
            "feasibilityScores": scores_columns,
            "blockers": blockers_columns,
            "approvals": approvals_columns,
            "handoffs": handoff_columns,
            "evidence": evidence_columns,
            "countries": countries_columns,
            "protocol": protocol_columns,
            "documents": doc_columns,
            "sites": sites_columns,
            "patientPool": patient_pool_columns,
            "startup": startup_columns,
            "quality": quality_columns,
            "financial": financial_columns,
            "qualification": qualification_columns,
        },
        "kpiCatalog": read_json(BASE_DIR / "06_json_payloads" / "dashboard_kpi_catalog.json"),
        "decisionPayload": read_json(BASE_DIR / "06_json_payloads" / "example_study_decision_payload.json"),
    }


def render_html(dataset: dict) -> str:
    template = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>ClinSpace Seed Data Dashboard</title>
  <style>
    :root {
      --bg: #f3efe7;
      --panel: rgba(255, 252, 247, 0.86);
      --panel-strong: #fffaf2;
      --ink: #10231c;
      --muted: #5e6d67;
      --line: rgba(16, 35, 28, 0.12);
      --accent: #0f766e;
      --accent-2: #c97a38;
      --good: #2f7d32;
      --warn: #b86b00;
      --bad: #a12f2f;
      --shadow: 0 20px 60px rgba(16, 35, 28, 0.08);
      --radius: 20px;
      --font-ui: "IBM Plex Sans", "Avenir Next", "Segoe UI", sans-serif;
      --font-display: "Iowan Old Style", "Georgia", serif;
    }

    * {
      box-sizing: border-box;
    }

    html, body {
      margin: 0;
      padding: 0;
      background:
        radial-gradient(circle at top left, rgba(15, 118, 110, 0.12), transparent 28%),
        radial-gradient(circle at top right, rgba(201, 122, 56, 0.14), transparent 22%),
        linear-gradient(180deg, #f5f0e8 0%, #efe8de 100%);
      color: var(--ink);
      font-family: var(--font-ui);
    }

    body {
      min-height: 100vh;
    }

    .shell {
      width: min(1440px, calc(100vw - 32px));
      margin: 24px auto 40px;
      display: grid;
      grid-template-columns: 320px minmax(0, 1fr);
      gap: 20px;
    }

    .sidebar,
    .panel {
      backdrop-filter: blur(14px);
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
    }

    .sidebar {
      padding: 22px;
      position: sticky;
      top: 24px;
      align-self: start;
    }

    .panel {
      padding: 24px;
      animation: fadeUp 320ms ease;
    }

    @keyframes fadeUp {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    h1, h2, h3 {
      margin: 0 0 12px;
      line-height: 1.05;
    }

    h1 {
      font-family: var(--font-display);
      font-size: clamp(2rem, 4vw, 3.2rem);
      letter-spacing: -0.03em;
    }

    h2 {
      font-size: 1.25rem;
    }

    h3 {
      font-size: 1rem;
    }

    p, li, td, th, input, select, button {
      font-size: 0.95rem;
      line-height: 1.5;
    }

    .eyebrow {
      text-transform: uppercase;
      letter-spacing: 0.12em;
      font-size: 0.72rem;
      color: var(--accent);
      font-weight: 700;
      margin-bottom: 12px;
    }

    .muted {
      color: var(--muted);
    }

    .stack {
      display: grid;
      gap: 20px;
    }

    .hero {
      display: grid;
      gap: 18px;
      grid-template-columns: minmax(0, 1.35fr) minmax(280px, 0.65fr);
      align-items: stretch;
    }

    .hero-copy {
      padding: 28px;
      border-radius: calc(var(--radius) - 4px);
      background:
        linear-gradient(135deg, rgba(15, 118, 110, 0.16), rgba(201, 122, 56, 0.06)),
        var(--panel-strong);
      border: 1px solid rgba(15, 118, 110, 0.14);
    }

    .hero-grid {
      display: grid;
      gap: 14px;
    }

    .controls {
      display: grid;
      gap: 12px;
      margin-top: 20px;
    }

    label {
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--muted);
      display: block;
      margin-bottom: 6px;
    }

    select, input {
      width: 100%;
      padding: 12px 14px;
      border-radius: 14px;
      border: 1px solid rgba(16, 35, 28, 0.16);
      background: rgba(255, 255, 255, 0.92);
      color: var(--ink);
    }

    .chip-row {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 12px;
    }

    .chip {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.74);
      border: 1px solid var(--line);
      font-size: 0.8rem;
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
    }

    .kpi-card {
      padding: 18px;
      border-radius: 18px;
      background: var(--panel-strong);
      border: 1px solid var(--line);
    }

    .kpi-card .value {
      font-size: 2rem;
      font-weight: 700;
      letter-spacing: -0.04em;
      margin-top: 6px;
    }

    .rag {
      display: inline-flex;
      align-items: center;
      padding: 5px 10px;
      border-radius: 999px;
      font-size: 0.76rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }

    .rag-green {
      color: #144b1d;
      background: rgba(47, 125, 50, 0.16);
    }

    .rag-amber {
      color: #7b4a06;
      background: rgba(184, 107, 0, 0.18);
    }

    .rag-red {
      color: #712121;
      background: rgba(161, 47, 47, 0.16);
    }

    .section-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }

    .subpanel {
      padding: 18px;
      border-radius: 18px;
      background: var(--panel-strong);
      border: 1px solid var(--line);
    }

    table {
      width: 100%;
      border-collapse: collapse;
    }

    th, td {
      text-align: left;
      padding: 10px 10px;
      border-bottom: 1px solid rgba(16, 35, 28, 0.08);
      vertical-align: top;
    }

    th {
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--muted);
    }

    tbody tr:hover {
      background: rgba(15, 118, 110, 0.05);
    }

    .list {
      display: grid;
      gap: 10px;
    }

    .list-item {
      padding: 14px;
      border: 1px solid var(--line);
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.75);
    }

    .tiny {
      font-size: 0.8rem;
    }

    .path {
      word-break: break-all;
      font-family: "SFMono-Regular", "Menlo", monospace;
      font-size: 0.78rem;
      color: var(--muted);
    }

    .table-browser {
      display: grid;
      gap: 14px;
      grid-template-columns: 300px minmax(0, 1fr);
    }

    .table-list {
      display: grid;
      gap: 10px;
      max-height: 70vh;
      overflow: auto;
      padding-right: 4px;
    }

    .table-button {
      text-align: left;
      width: 100%;
      padding: 14px;
      border-radius: 16px;
      border: 1px solid var(--line);
      background: rgba(255, 255, 255, 0.82);
      cursor: pointer;
      transition: transform 180ms ease, border-color 180ms ease;
    }

    .table-button:hover,
    .table-button.active {
      transform: translateY(-1px);
      border-color: rgba(15, 118, 110, 0.42);
    }

    pre {
      margin: 0;
      max-height: 440px;
      overflow: auto;
      padding: 16px;
      border-radius: 16px;
      background: #10231c;
      color: #e6f1ec;
      font-size: 0.8rem;
    }

    .footer-note {
      padding: 16px 18px;
      border-radius: 18px;
      border: 1px solid rgba(201, 122, 56, 0.2);
      background: rgba(201, 122, 56, 0.08);
    }

    a {
      color: var(--accent);
    }

    @media (max-width: 1120px) {
      .shell,
      .hero,
      .kpi-grid,
      .section-grid,
      .table-browser {
        grid-template-columns: 1fr;
      }

      .sidebar {
        position: static;
      }
    }
  </style>
</head>
<body>
  <div class="shell">
    <aside class="sidebar stack">
      <div>
        <div class="eyebrow">ClinSpace</div>
        <h2>Seed Data Navigator</h2>
        <p class="muted">Standalone cockpit for the feasibility seed pack. It surfaces the dashboard-ready joins and keeps every raw file visible for direct reference.</p>
      </div>

      <div class="controls">
        <div>
          <label for="studySelect">Study</label>
          <select id="studySelect"></select>
        </div>
        <div>
          <label for="tableSearch">Raw Table Search</label>
          <input id="tableSearch" placeholder="Search file names or columns" />
        </div>
      </div>

      <div class="footer-note tiny">
        Synthetic fields are intentionally preserved. Treat `_mock`, `mock_*`, and `SRC-MOCK-SPONSOR-OPS` as demo-only operational data.
      </div>

      <div class="tiny muted">
        Generated from `__BASE_DIR__`
      </div>
      <div class="tiny muted">
        Dashboard build: __GENERATED_AT__
      </div>
    </aside>

    <main class="stack">
      <section class="hero">
        <div class="hero-copy">
          <div class="eyebrow">Executive Cockpit</div>
          <h1 id="studyTitle"></h1>
          <p id="studySummary" class="muted"></p>
          <div id="studyChips" class="chip-row"></div>
        </div>
        <div class="hero-grid">
          <div class="panel">
            <div class="eyebrow">Requirement Fit</div>
            <p class="muted">This viewer maps directly to the three layers from the dashboard manual: executive cockpit, assessment workbench, and evidence/governance cockpit.</p>
            <div id="decisionPayloadPreview" class="tiny"></div>
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="eyebrow">Core Metrics</div>
        <div id="kpiGrid" class="kpi-grid"></div>
      </section>

      <section class="section-grid">
        <div class="panel">
          <div class="eyebrow">Program and Protocol</div>
          <div id="programProtocol"></div>
        </div>
        <div class="panel">
          <div class="eyebrow">Governance Snapshot</div>
          <div id="governance"></div>
        </div>
      </section>

      <section class="section-grid">
        <div class="panel">
          <div class="eyebrow">Top Countries</div>
          <div id="countryTable"></div>
        </div>
        <div class="panel">
          <div class="eyebrow">Site Ranking</div>
          <div id="siteTable"></div>
        </div>
      </section>

      <section class="section-grid">
        <div class="panel">
          <div class="eyebrow">Open Blockers</div>
          <div id="blockerList" class="list"></div>
        </div>
        <div class="panel">
          <div class="eyebrow">Document Gates</div>
          <div id="documentList" class="list"></div>
        </div>
      </section>

      <section class="panel">
        <div class="eyebrow">Raw Data Reference</div>
        <div class="table-browser">
          <div>
            <div id="tableList" class="table-list"></div>
          </div>
          <div class="subpanel">
            <h2 id="rawTitle">Select a file</h2>
            <p id="rawMeta" class="muted"></p>
            <p id="rawPath" class="path"></p>
            <p class="tiny"><a id="rawLink" href="#" target="_blank" rel="noreferrer">Open raw file</a></p>
            <div id="rawPreview"></div>
          </div>
        </div>
      </section>
    </main>
  </div>

  <script>
    const DATA = __DATA__;

    const state = {
      studyId: DATA.studies[0]?.studyId,
      selectedTable: Object.keys(DATA.rawTables)[0] || null,
      search: ""
    };

    const studySelect = document.getElementById("studySelect");
    const tableSearch = document.getElementById("tableSearch");
    const tableList = document.getElementById("tableList");

    function ragClass(value) {
      if (!value) return "rag rag-amber";
      if (String(value).toLowerCase().includes("red")) return "rag rag-red";
      if (String(value).toLowerCase().includes("green")) return "rag rag-green";
      return "rag rag-amber";
    }

    function escapeHtml(value) {
      return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
    }

    function formatNumber(value, suffix = "") {
      if (value === null || value === undefined || value === "") return "n/a";
      return `${Number(value).toFixed(Number.isInteger(Number(value)) ? 0 : 1)}${suffix}`;
    }

    function studyData() {
      return DATA.studies.find((study) => study.studyId === state.studyId) || DATA.studies[0];
    }

    function renderStudySelect() {
      studySelect.innerHTML = DATA.studies
        .map((study) => `<option value="${study.studyId}">${escapeHtml(study.studyId)} · ${escapeHtml(study.studyShortName)}</option>`)
        .join("");
      studySelect.value = state.studyId;
    }

    function renderHero(study) {
      document.getElementById("studyTitle").textContent = study.studyShortName;
      document.getElementById("studySummary").textContent =
        `${study.studyId} · ${study.phase} · ${study.indication}. Public anchor ${study.nctId}. Recommendation: ${study.recommendation}.`;

      document.getElementById("studyChips").innerHTML = `
        <span class="${ragClass(study.scoreBand)}">${escapeHtml(study.scoreBand || "amber")}</span>
        <span class="chip">Program ${escapeHtml(study.programId || "n/a")}</span>
        <span class="chip">Target enrollment ${escapeHtml(formatNumber(study.targetEnrollment))}</span>
        <span class="chip">Top score driver ${escapeHtml(study.topScoreDriver || "n/a")}</span>
        <span class="chip">Countries ${escapeHtml(formatNumber(study.countryCount))}</span>
        <span class="chip">Sites ${escapeHtml(formatNumber(study.siteCount))}</span>
      `;

      document.getElementById("decisionPayloadPreview").innerHTML = `
        <div class="list-item">
          <strong>Decision payload anchor</strong>
          <div class="tiny muted">Example payload study: ${escapeHtml(DATA.decisionPayload.study_id)}</div>
          <div class="tiny">Risk domains: ${escapeHtml(DATA.decisionPayload.dashboard_cards.risk_domains.join(", "))}</div>
        </div>
      `;
    }

    function renderKpis(study) {
      const cards = [
        ["Overall feasibility", formatNumber(study.overallScore), study.scoreBand],
        ["Confidence score", formatNumber(study.confidenceScore, "%"), "Evidence-backed confidence"],
        ["Open blockers", formatNumber(study.openBlockers), `${formatNumber(study.highOpenBlockers)} high severity`],
        ["Shortlisted sites", `${formatNumber(study.shortlistedSiteCount)}/${formatNumber(study.siteCount)}`, "Selected or backup"],
        ["Country average", formatNumber(study.countryAverageScore), study.topCountry ? `Top: ${study.topCountry.country_code} ${formatNumber(study.topCountry.country_feasibility_score)}` : "No countries"],
        ["Protocol score", formatNumber(study.protocolScore), `Complexity ${formatNumber(study.protocolComplexity)}`],
        ["Document readiness", formatNumber(study.documentReadinessScore), `Operational readiness ${formatNumber(study.operationalReadinessScore)}`],
        ["Handoff transfer", `${formatNumber(study.handoffTransferredCount)}/${formatNumber(study.handoffCount)}`, "Transferred to downstream systems"]
      ];

      document.getElementById("kpiGrid").innerHTML = cards
        .map(([label, value, sublabel]) => `
          <div class="kpi-card">
            <div class="tiny muted">${escapeHtml(label)}</div>
            <div class="value">${escapeHtml(value)}</div>
            <div class="tiny muted">${escapeHtml(sublabel)}</div>
          </div>
        `)
        .join("");
    }

    function renderProgramProtocol(study) {
      const topCountries = study.countries.slice(0, 5)
        .map((row) => `<li>${escapeHtml(row.country_code)} · ${escapeHtml(formatNumber(row.country_feasibility_score))} · ${escapeHtml(row.recommended_country_status)}</li>`)
        .join("");

      document.getElementById("programProtocol").innerHTML = `
        <div class="subpanel">
          <h3>Program fit</h3>
          <p class="muted tiny">Country feasibility, epidemiology fit, and competition are already shaped to support the program dashboard layer from the manual.</p>
          <ul>
            ${topCountries}
          </ul>
        </div>
        <div class="subpanel" style="margin-top: 12px;">
          <h3>Protocol fit</h3>
          <table>
            <tbody>
              <tr><th>Protocol complexity</th><td>${escapeHtml(formatNumber(study.protocolComplexity))}</td></tr>
              <tr><th>Protocol feasibility</th><td>${escapeHtml(formatNumber(study.protocolScore))}</td></tr>
              <tr><th>Document readiness</th><td>${escapeHtml(formatNumber(study.documentReadinessScore))}</td></tr>
              <tr><th>Operational readiness</th><td>${escapeHtml(formatNumber(study.operationalReadinessScore))}</td></tr>
            </tbody>
          </table>
        </div>
      `;
    }

    function renderGovernance(study) {
      const approval = study.approval;
      const approvalHtml = approval
        ? `
          <div class="list-item">
            <strong>${escapeHtml(approval.approval_stage)}</strong>
            <div class="tiny muted">${escapeHtml(approval.approval_status)} · round ${escapeHtml(approval.review_round_mock)}</div>
            <div class="tiny">${escapeHtml(approval.decision_rationale_mock)}</div>
          </div>
        `
        : '<div class="list-item tiny muted">No approval row found for this study.</div>';

      document.getElementById("governance").innerHTML = `
        ${approvalHtml}
        <div class="subpanel" style="margin-top: 12px;">
          <table>
            <tbody>
              <tr><th>Evidence rows</th><td>${escapeHtml(formatNumber(study.evidenceCount))}</td></tr>
              <tr><th>Current evidence</th><td>${escapeHtml(formatNumber(study.currentEvidenceCount))}</td></tr>
              <tr><th>Verified evidence</th><td>${escapeHtml(formatNumber(study.verifiedEvidenceCount))}</td></tr>
              <tr><th>Blocker states</th><td>${escapeHtml(Object.entries(study.blockerStatusCounts).map(([k, v]) => `${k}:${v}`).join(" · "))}</td></tr>
            </tbody>
          </table>
        </div>
      `;
    }

    function renderCountryTable(study) {
      const rows = study.countries.length
        ? study.countries.map((row) => `
            <tr>
              <td>${escapeHtml(row.country_code)}</td>
              <td>${escapeHtml(row.country_name)}</td>
              <td>${escapeHtml(formatNumber(row.country_feasibility_score))}</td>
              <td>${escapeHtml(formatNumber(row.expected_startup_days_mock))}</td>
              <td>${escapeHtml(row.recommended_country_status)}</td>
            </tr>
          `).join("")
        : '<tr><td colspan="5" class="muted">No country rows found.</td></tr>';

      document.getElementById("countryTable").innerHTML = `
        <table>
          <thead>
            <tr><th>Code</th><th>Country</th><th>Score</th><th>Startup days</th><th>Status</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      `;
    }

    function renderSiteTable(study) {
      const rows = (DATA.siteTables[study.studyId] || []).slice(0, 12);
      const markup = rows.length
        ? rows.map((row) => `
            <tr>
              <td>${escapeHtml(row.siteName)}</td>
              <td>${escapeHtml(row.countryCode)}</td>
              <td>${escapeHtml(formatNumber(row.overallScore))}</td>
              <td>${escapeHtml(formatNumber(row.enrollmentRatio))}</td>
              <td>${escapeHtml(formatNumber(row.startupScore))}</td>
              <td>${escapeHtml(formatNumber(row.openBlockers))}</td>
            </tr>
          `).join("")
        : '<tr><td colspan="6" class="muted">No site rows found.</td></tr>';

      document.getElementById("siteTable").innerHTML = `
        <table>
          <thead>
            <tr><th>Site</th><th>Country</th><th>Score</th><th>Enroll ratio</th><th>Startup</th><th>Open blockers</th></tr>
          </thead>
          <tbody>${markup}</tbody>
        </table>
      `;
    }

    function renderList(targetId, rows, formatter, emptyMessage) {
      const target = document.getElementById(targetId);
      if (!rows.length) {
        target.innerHTML = `<div class="list-item tiny muted">${escapeHtml(emptyMessage)}</div>`;
        return;
      }
      target.innerHTML = rows.map(formatter).join("");
    }

    function renderStudyPanels() {
      const study = studyData();
      renderHero(study);
      renderKpis(study);
      renderProgramProtocol(study);
      renderGovernance(study);
      renderCountryTable(study);
      renderSiteTable(study);

      renderList(
        "blockerList",
        study.blockers,
        (row) => `
          <div class="list-item">
            <div><strong>${escapeHtml(row.scope_type)} ${escapeHtml(row.scope_id)}</strong> <span class="${ragClass(row.severity === "high" ? "red" : "amber")}">${escapeHtml(row.severity)}</span></div>
            <div class="tiny muted">${escapeHtml(row.blocker_status)} · due ${escapeHtml(row.due_date_mock)}</div>
            <div class="tiny">${escapeHtml(row.blocker_description_mock)}</div>
            <div class="tiny muted">Mitigation: ${escapeHtml(row.recommended_mitigation_mock)}</div>
          </div>
        `,
        "No open blockers for this study."
      );

      renderList(
        "documentList",
        study.documents,
        (row) => `
          <div class="list-item">
            <div><strong>${escapeHtml(row.document_name || row.document_name_mock || row.document_type || "Document")}</strong></div>
            <div class="tiny muted">${escapeHtml(row.status_mock || row.document_status_mock || row.readiness_status_mock || "status unavailable")}</div>
            <div class="tiny">Required before feasibility: ${escapeHtml(row.required_before_protocol_feasibility_flag || "n/a")}</div>
          </div>
        `,
        "No document readiness rows found."
      );
    }

    function filteredTables() {
      const query = state.search.trim().toLowerCase();
      const entries = Object.entries(DATA.rawTables);
      if (!query) return entries;
      return entries.filter(([name, table]) => {
        const haystack = `${name} ${(table.columns || []).join(" ")}`.toLowerCase();
        return haystack.includes(query);
      });
    }

    function renderRawTableList() {
      const entries = filteredTables();
      if (!entries.length) {
        tableList.innerHTML = '<div class="list-item tiny muted">No tables match the current search.</div>';
        return;
      }

      if (!entries.some(([name]) => name === state.selectedTable)) {
        state.selectedTable = entries[0][0];
      }

      tableList.innerHTML = entries.map(([name, table]) => `
        <button class="table-button ${state.selectedTable === name ? "active" : ""}" data-table="${name}">
          <div><strong>${escapeHtml(name)}</strong></div>
          <div class="tiny muted">${escapeHtml(table.type.toUpperCase())}${table.rowCount !== null && table.rowCount !== undefined ? ` · ${table.rowCount} rows` : ""}</div>
        </button>
      `).join("");

      tableList.querySelectorAll("[data-table]").forEach((button) => {
        button.addEventListener("click", () => {
          state.selectedTable = button.getAttribute("data-table");
          renderRawTableList();
          renderRawPreview();
        });
      });
    }

    function renderRawPreview() {
      const name = state.selectedTable;
      const table = DATA.rawTables[name];
      if (!table) return;

      document.getElementById("rawTitle").textContent = name;
      document.getElementById("rawMeta").textContent = table.type === "csv"
        ? `${table.rowCount} rows · ${(table.columns || []).length} columns`
        : `JSON payload${table.rowCount !== null && table.rowCount !== undefined ? ` · ${table.rowCount} rows` : ""}`;
      document.getElementById("rawPath").textContent = table.path;
      document.getElementById("rawLink").href = table.fileUri;

      if (table.type === "csv") {
        const columns = table.columns || [];
        const header = columns.map((column) => `<th>${escapeHtml(column)}</th>`).join("");
        const rows = table.preview.map((row) => `
          <tr>${columns.map((column) => `<td>${escapeHtml(row[column])}</td>`).join("")}</tr>
        `).join("");
        document.getElementById("rawPreview").innerHTML = `
          <table>
            <thead><tr>${header}</tr></thead>
            <tbody>${rows}</tbody>
          </table>
        `;
      } else {
        document.getElementById("rawPreview").innerHTML = `<pre>${escapeHtml(JSON.stringify(table.preview, null, 2))}</pre>`;
      }
    }

    function renderAll() {
      renderStudyPanels();
      renderRawTableList();
      renderRawPreview();
    }

    studySelect.addEventListener("change", (event) => {
      state.studyId = event.target.value;
      renderStudyPanels();
    });

    tableSearch.addEventListener("input", (event) => {
      state.search = event.target.value;
      renderRawTableList();
      renderRawPreview();
    });

    renderStudySelect();
    renderAll();
  </script>
</body>
</html>
"""

    return (
        template.replace("__DATA__", json.dumps(dataset, ensure_ascii=False))
        .replace("__GENERATED_AT__", dataset["generatedAt"])
        .replace("__BASE_DIR__", str(BASE_DIR))
    )


def main() -> None:
    dataset = build_dataset()
    OUTPUT_PATH.write_text(render_html(dataset), encoding="utf-8")
    print(f"Wrote {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
