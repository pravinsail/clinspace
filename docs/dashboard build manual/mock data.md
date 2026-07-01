Created a **raw seed data pack** for your ClinSpace feasibility build.

[Download the seed data ZIP](sandbox:/mnt/data/clinspace_feasibility_seed_data_pack.zip)

## What is inside

The pack includes:

| Area                 | Files                                                                              |
| -------------------- | ---------------------------------------------------------------------------------- |
| Public trial seed    | `studies.csv` with oncology study anchors                                          |
| Program feasibility  | country, epidemiology, competition, vendor/operating model                         |
| Protocol feasibility | protocol complexity, eligibility, visit schedule, operational readiness, documents |
| Site feasibility     | sites, patient pool, capacity, startup, quality, finance, qualification            |
| Controls             | requests, questionnaire, evidence, scoring rules, blockers, approvals, handoff     |
| Build support        | `data_dictionary.csv`, JSON payloads, SQL DDL, README                              |

## Study types included

The mock/public mix covers:

| Study type                                       | Example anchor                                                         |
| ------------------------------------------------ | ---------------------------------------------------------------------- |
| Individualized mRNA neoantigen immunotherapy     | BioNTech/Genentech/Roche-style autogene cevumeran / BNT122 / RO7198457 |
| Individualized adjuvant PDAC study               | `NCT05968326`                                                          |
| Individualized colorectal ctDNA-positive study   | `NCT04813627`                                                          |
| Individualized melanoma study                    | `NCT03815058`                                                          |
| Personalized mRNA vaccine + checkpoint inhibitor | `NCT03897881`                                                          |
| Standard immuno-oncology NSCLC                   | `NCT03425643`                                                          |
| Cell therapy oncology                            | `NCT03548207`                                                          |
| ADC breast cancer                                | `NCT04622319`                                                          |

ClinicalTrials.gov is the main public registry source to pull study-level fields such as NCT ID, status, phase, enrollment, arms, eligibility, sponsors, and locations. The current ClinicalTrials.gov API supports programmatic access and downloadable study records. ([ClinicalTrials.gov][1])

For the BioNTech individualized study anchor, I used public references around **autogene cevumeran / BNT122 / RO7198457**, including BioNTech’s public iNeST description, the PDAC Phase 1 public update, and references to randomized studies in colorectal cancer and melanoma. BioNTech describes iNeST as individualized therapy based on each patient’s tumor, with real-time NGS/bioinformatics and on-demand GMP manufacturing. ([BioNTech][2])

For epidemiology placeholders, the pack points to IARC/GLOBOCAN and SEER as public sources to replace mock incidence and geography data later. GLOBOCAN provides global cancer statistics, while SEER provides U.S. cancer incidence data with demographics, primary tumor site, morphology, stage, treatment, and follow-up fields. ([Global Cancer Observatory][3])

## Important caveat

The **registry anchors are public**, but the following are **mock/synthetic** because they are normally internal sponsor/CRO/site data:

```text
site capacity
patient pool estimates
startup cycle times
quality history
contracting risk
questionnaire answers
evidence confidence
scoring
blockers
handoff readiness
```

Every synthetic field is marked with `_mock`, `data_class`, or `SRC-MOCK-SPONSOR-OPS`.

## How to use it in your app

Start with these tables:

```text
01_public_trial_seed/studies.csv
05_controls/feasibility_scores.csv
05_controls/blockers.csv
04_site_feasibility/sites.csv
04_site_feasibility/site_patient_pool.csv
04_site_feasibility/site_startup_readiness.csv
03_protocol_feasibility/protocol_assessment.csv
02_program_feasibility/country_feasibility.csv
05_controls/evidence_register.csv
```

Best first dashboards to build from this:

```text
1. Feasibility Command Center
2. Study feasibility profile
3. Country feasibility heatmap
4. Site ranking table
5. Site profile page
6. Blocker and mitigation board
7. Evidence completeness panel
8. Handoff readiness to CTMS / startup / eTMF
```

The ZIP also includes `create_seed_tables.sql`, so you can load the CSVs into DuckDB/Postgres quickly.

[1]: https://clinicaltrials.gov/data-api/api?utm_source=chatgpt.com "ClinicalTrials.gov API"
[2]: https://investors.biontech.de/news-releases/news-release-details/positive-phase-1-data-mrna-based-individualized-neoantigen/ "Positive Phase 1 Data from mRNA-based Individualized Neoantigen Specific Immunotherapy in Patients with Resected Pancreatic Cancer presented at ASCO | BioNTech"
[3]: https://gco.iarc.who.int/?utm_source=chatgpt.com "Global Cancer Observatory"



Yes. Important correction: the seed pack is a **realistic demo dataset**, not a fully verified public-data extract. It mixes public anchors with synthetic feasibility layers.

I created a detailed truth map you can use directly:

[Download data truth map CSV](sandbox:/mnt/data/clinspace_seed_data_truth_map.csv)
[Download data truth map Markdown](sandbox:/mnt/data/clinspace_seed_data_truth_map.md)

## Simple rule to classify the seed data

| Classification             | How to identify it                                                                                           | Meaning                                                             |
| -------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| **Public / actual anchor** | `source_ids` = `SRC-CTGOV-*`, BioNTech source, IARC, SEER, and no `_mock` suffix                             | Publicly available reference or source anchor                       |
| **Mock / synthetic**       | Column ends with `_mock`, `data_class` starts with `mock_*`, or `source_ids` contains `SRC-MOCK-SPONSOR-OPS` | Generated demo data                                                 |
| **Derived mock**           | `data_class = derived_mock`                                                                                  | Calculated from mock inputs, sometimes shaped around public anchors |
| **Forecast / assumed**     | Terms like `expected`, `forecast`, `score`, `readiness`, `risk`, `recommended`                               | Not factual; assumed for demo decision logic                        |
| **Needs API refresh**      | `*_public_or_mock`, `verify by API`, `contains_mock_fields=True`                                             | Treat as not final until reloaded from source                       |

ClinicalTrials.gov can provide real study-level registry fields such as recruitment status, eligibility criteria, phase, sponsor/collaborator metadata, locations, and study records. ([ClinicalTrials.gov][1]) BioNTech publicly confirms the PDAC autogene cevumeran Phase 2 study `NCT05968326`, expected enrollment of approximately 260 patients, and the treatment comparison of autogene cevumeran + atezolizumab + mFOLFIRINOX versus mFOLFIRINOX. ([BioNTech][2])

---

# 1. Data that is public / actual anchor

## Mostly public anchor

| File                                          | What is public/actual                                                                                                                      |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `01_public_trial_seed/studies.csv`            | NCT IDs, registry URLs, public study anchors, broad indication, phase/design/intervention where taken from public registry/company sources |
| `00_sources/source_catalog.csv`               | Public source names, URLs, source type                                                                                                     |
| `02_program_feasibility/programs.csv`         | Conceptual modality grouping, loosely anchored to public oncology modalities                                                               |
| `02_program_feasibility/countries_master.csv` | Country code, country name, broad region only                                                                                              |

For the BioNTech-style individualized study, public sources support the iNeST/autogene cevumeran/BNT122/RO7198457 framing, including individualized tumor-specific neoantigen selection and mRNA therapy logic. ([BioNTech][3]) BioNTech also publicly references `NCT04813627` for ctDNA-positive colorectal cancer and `NCT03815058` for advanced melanoma. ([BioNTech][3])

## Public study anchors in the seed pack

| Study                                              | Public confidence                           |
| -------------------------------------------------- | ------------------------------------------- |
| `NCT05968326` PDAC autogene cevumeran              | Strong public anchor                        |
| `NCT04813627` colorectal cancer autogene cevumeran | Public anchor, but pack fields need refresh |
| `NCT03815058` melanoma autogene cevumeran          | Public anchor                               |
| `NCT03897881` personalized mRNA vaccine melanoma   | Public anchor, but not BioNTech             |
| `NCT03425643` perioperative pembrolizumab NSCLC    | Public anchor                               |
| `NCT03548207` cilta-cel / JNJ-68284528             | Public anchor                               |
| `NCT04622319` T-DXd breast cancer                  | Public anchor                               |

ClinicalTrials.gov search results confirm public records for `NCT03425643`, `NCT03548207`, and `NCT04622319`. ([ClinicalTrials.gov][4])

---

# 2. Data that is mock / synthetic

These are **not real** and should be treated only as demo seed data.

| Area                     | Files                                                   |
| ------------------------ | ------------------------------------------------------- |
| Site master              | `04_site_feasibility/sites.csv`                         |
| Site patient pool        | `04_site_feasibility/site_patient_pool.csv`             |
| Site capacity            | `04_site_feasibility/site_capacity.csv`                 |
| Startup readiness        | `04_site_feasibility/site_startup_readiness.csv`        |
| Site quality history     | `04_site_feasibility/site_quality_history.csv`          |
| Financial/contracting    | `04_site_feasibility/site_financial_contracting.csv`    |
| Qualification validation | `04_site_feasibility/site_qualification_validation.csv` |
| Vendor model             | `02_program_feasibility/vendor_operating_model.csv`     |
| Questionnaire responses  | `05_controls/questionnaire_responses.csv`               |
| Evidence register        | `05_controls/evidence_register.csv`                     |
| Approvals                | `05_controls/approvals.csv`                             |
| Handoff readiness        | `05_controls/handoff_readiness.csv`                     |

Example: `site_name_mock`, `active_competing_trials_mock`, `forecast_monthly_enrollment_rate_mock`, `startup_readiness_score_mock`, `historical_quality_score_mock` are all synthetic.

---

# 3. Data that is calculated / derived from mock data

These are useful for dashboards, but not factual.

| File                                                 | Derived fields                                              |
| ---------------------------------------------------- | ----------------------------------------------------------- |
| `05_controls/feasibility_scores.csv`                 | Overall feasibility score, confidence score, recommendation |
| `05_controls/blockers.csv`                           | Blockers generated from mock scoring rules                  |
| `02_program_feasibility/country_feasibility.csv`     | Country feasibility score and recommended status            |
| `03_protocol_feasibility/protocol_assessment.csv`    | Overall protocol feasibility score                          |
| `04_site_feasibility/site_patient_pool.csv`          | Recruitment feasibility ratio                               |
| `04_site_feasibility/site_capacity.csv`              | Capacity fit score                                          |
| `04_site_feasibility/site_financial_contracting.csv` | Financial contracting feasibility score                     |
| `04_site_feasibility/site_quality_history.csv`       | Historical quality score                                    |

Example:

```text
recruitment_feasibility_ratio_mock
= forecast_monthly_enrollment_rate_mock / required_monthly_enrollment_rate_mock
```

Because both inputs are mock, the derived result is also mock.

---

# 4. Data that is forecasted or assumed from public anchors

These are **plausible assumptions**, not verified facts.

| Field type                    | Example                                                                                                      |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Operational requirement flags | `requires_tumor_ngs`, `requires_central_lab`, `requires_central_imaging`, `requires_on_demand_manufacturing` |
| Expected startup values       | `expected_startup_days_mock`, `expected_contract_cycle_days_mock`                                            |
| Risk scores                   | `ctq_risk_score_mock`, `competitive_trial_pressure_score_mock`                                               |
| Readiness scores              | `document_package_readiness_score_mock`, `digital_system_feasibility_score_mock`                             |
| Forecasts                     | `forecast_monthly_enrollment_rate_mock`                                                                      |
| Recommendations               | `selected_status_recommendation`, `recommended_country_status`                                               |

For example, for individualized autogene cevumeran studies, `requires_tumor_ngs = true` is a reasonable inference because BioNTech describes iNeST as individualized therapy based on real-time NGS and bioinformatic neoantigen discovery. ([BioNTech][3]) But in the dataset this is still a **feasibility model assumption**, not a source-extracted protocol field.

---

# 5. Epidemiology data status

This is important: the file below is **not real epidemiology**.

| File                                                 | Status                   |
| ---------------------------------------------------- | ------------------------ |
| `02_program_feasibility/epidemiology_by_country.csv` | Derived mock values only |

The seed pack references IARC/GLOBOCAN and SEER, but the numeric values in the CSV were not pulled directly from those sources. GLOBOCAN provides country-level cancer incidence, mortality, and prevalence estimates; SEER provides U.S. cancer incidence data from population-based registries and includes demographics, tumor site, morphology, stage, first course of treatment, and follow-up fields. ([Global Cancer Observatory][5])

So for now:

```text
epidemiology_by_country.csv = mock-shaped values
not actual GLOBOCAN / SEER extract
```

---

# 6. Recommended data trust levels for your app

Use this in your UI/data model:

| Trust level | Label in app                      | Use for decision?         |
| ----------- | --------------------------------- | ------------------------- |
| Level 1     | Public verified                   | Yes, but cite source/date |
| Level 2     | Public anchor, not refreshed      | Use as context only       |
| Level 3     | Derived from public + assumptions | Use for scenario planning |
| Level 4     | Mock operational                  | Demo only                 |
| Level 5     | Derived from mock                 | Demo only, never factual  |

For your current seed pack, I would label most data as:

```text
Public anchor: study IDs, registry URLs, broad study identity
Mock: site, vendor, questionnaire, evidence, capacity, quality, contracting
Derived mock: feasibility scores, blockers, recommendations, readiness scores
Assumed from public anchor: operational flags and therapy complexity indicators
```

---

# 7. What to replace first with real data

Priority order:

| Priority | Replace this                      | Real source                                           |
| -------- | --------------------------------- | ----------------------------------------------------- |
| 1        | `studies.csv`                     | ClinicalTrials.gov API v2                             |
| 2        | `epidemiology_by_country.csv`     | GLOBOCAN / SEER / national registries                 |
| 3        | `competitive_trial_landscape.csv` | ClinicalTrials.gov, EU CTR/CTIS, Citeline/IQVIA later |
| 4        | `sites.csv`                       | Mock initially; later CTMS/site master                |
| 5        | `site_patient_pool.csv`           | Site questionnaire + historical recruitment           |
| 6        | `site_startup_readiness.csv`      | CTMS/startup tracker                                  |
| 7        | `site_quality_history.csv`        | QMS/monitoring/audit systems                          |
| 8        | `evidence_register.csv`           | eTMF/SharePoint/document metadata                     |
| 9        | `feasibility_scores.csv`          | Recalculate after replacing inputs                    |

Best next implementation move: add a `data_lineage_status` field to every table with values like `public_verified`, `public_anchor`, `mock`, `derived_mock`, `forecast_assumption`.

[1]: https://clinicaltrials.gov/data-api/api?utm_source=chatgpt.com "ClinicalTrials.gov API"
[2]: https://investors.biontech.de/news-releases/news-release-details/biontech-expands-late-stage-clinical-oncology-portfolio "BioNTech Expands Late-Stage Clinical Oncology Portfolio with Initiation of further Phase 2 Trial with mRNA-based Individualized Neoantigen Specific Immunotherapy in New Cancer Indication | BioNTech"
[3]: https://investors.biontech.de/news-releases/news-release-details/positive-phase-1-data-mrna-based-individualized-neoantigen/ "Positive Phase 1 Data from mRNA-based Individualized Neoantigen Specific Immunotherapy in Patients with Resected Pancreatic Cancer presented at ASCO | BioNTech"
[4]: https://clinicaltrials.gov/study/NCT03425643?utm_source=chatgpt.com "NCT03425643 | Efficacy and Safety of Pembrolizumab (MK ..."
[5]: https://gco.iarc.who.int/?utm_source=chatgpt.com "Global Cancer Observatory"
