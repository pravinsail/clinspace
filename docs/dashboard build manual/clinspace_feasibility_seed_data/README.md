# ClinSpace Clinical Trial Feasibility Seed Data Pack

Generated: 2026-04-19

## Purpose

This pack gives you raw CSV/JSON seed data for building a clinical trial feasibility product demo.

It deliberately mixes:

1. **Public registry anchors** from ClinicalTrials.gov-style records.
2. **Public company/epidemiology anchors** for BioNTech iNeST/BNT122 and cancer epidemiology.
3. **Synthetic operational feasibility data** for fields that are normally sponsor/CRO/site internal.

Use this to build dashboards, scoring logic, blocker logic, questionnaire workflows, evidence capture, approval review, and handoff readiness.

## Important data-use note

This is **not real sponsor feasibility data**. Treat every field ending in `_mock`, every row with `data_class` containing `mock`, and every row with `SRC-MOCK-SPONSOR-OPS` as synthetic.

The public anchors are included to make the demo realistic, especially for:
- BioNTech / Genentech / Roche-style individualized mRNA neoantigen immunotherapy workflows.
- Standard oncology immunotherapy.
- ADC oncology.
- Cell therapy oncology.

## Folder structure

```text
00_sources/
  source_catalog.csv

01_public_trial_seed/
  studies.csv

02_program_feasibility/
  programs.csv
  countries_master.csv
  country_feasibility.csv
  epidemiology_by_country.csv
  competitive_trial_landscape.csv
  vendor_operating_model.csv

03_protocol_feasibility/
  protocol_assessment.csv
  eligibility_criteria.csv
  visit_schedule.csv
  operational_model_readiness.csv
  document_package_readiness.csv

04_site_feasibility/
  sites.csv
  site_patient_pool.csv
  site_capacity.csv
  site_startup_readiness.csv
  site_quality_history.csv
  site_financial_contracting.csv
  site_qualification_validation.csv

05_controls/
  feasibility_requests.csv
  questionnaire_definitions.csv
  questionnaire_responses.csv
  evidence_register.csv
  scoring_rules.csv
  feasibility_scores.csv
  blockers.csv
  approvals.csv
  handoff_readiness.csv

06_json_payloads/
  dashboard_kpi_catalog.json
  example_study_decision_payload.json

07_sql/
  create_seed_tables.sql

data_dictionary.csv
```

## Suggested app usage

### First MVP pages

1. Feasibility Command Center
2. Program/Country Feasibility
3. Protocol Feasibility
4. Site Ranking and Site Profile
5. Evidence, Blockers, Approval, Handoff

### Suggested first joins

```sql
-- Site ranking
SELECT
  s.study_id,
  s.site_id,
  s.site_name_mock,
  s.country_code,
  fs.overall_feasibility_score_mock,
  fs.confidence_score_mock,
  fs.score_band,
  fs.selected_status_recommendation
FROM "04_site_feasibility__sites" s
JOIN "05_controls__feasibility_scores" fs
  ON fs.scope_type = 'site'
 AND fs.scope_id = s.site_id;
```

```sql
-- Open blockers by study/site
SELECT
  b.study_id,
  b.scope_type,
  b.scope_id,
  b.severity,
  b.blocker_status,
  b.blocker_description_mock,
  b.recommended_mitigation_mock
FROM "05_controls__blockers" b
WHERE b.blocker_status <> 'closed';
```

```sql
-- Country feasibility heatmap input
SELECT
  study_id,
  country_code,
  country_name,
  country_feasibility_score,
  expected_startup_days_mock,
  competitive_trial_pressure_score_mock,
  recommended_country_status
FROM "02_program_feasibility__country_feasibility";
```

## How to replace mock data later

Replace these mock layers first:

1. `site_patient_pool.csv` with actual site response + historical CTMS recruitment data.
2. `site_startup_readiness.csv` with CTMS/startup tracker data.
3. `site_quality_history.csv` with QA/monitoring issue summaries.
4. `evidence_register.csv` with real document/evidence object metadata.
5. `country_feasibility.csv` with registry, startup benchmark and country ops intelligence.
6. `competitive_trial_landscape.csv` with ClinicalTrials.gov/Citeline/IQVIA-derived trial pressure.

## Public API extraction pointer

ClinicalTrials.gov v2 pattern:

```text
GET https://clinicaltrials.gov/api/v2/studies?query.term=oncology&format=json&pageSize=100
GET https://clinicaltrials.gov/api/v2/studies/NCT05968326
```

Store the raw JSON separately and transform into the seed tables rather than overwriting source data.
