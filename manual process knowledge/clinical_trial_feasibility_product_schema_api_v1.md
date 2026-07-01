# Clinical Trial Feasibility POC v2 — Product Schema and API Model

Generated: 2026-04-18

## 1. Purpose

This document translates the Excel feasibility POC into a product-ready schema and API model.

The product should preserve the workbook logic while replacing manual Excel dependency with:
- structured domain entities
- versioned assessments
- configurable scoring
- evidence traceability
- blocker and mitigation workflow
- governance decision audit trail
- downstream handoff to Study Startup, CTMS, eTMF and related systems
- outcome tracking for model calibration

---

## 2. Product capability model

```text
Clinical Trial Feasibility Platform
├── Feasibility intake
├── Program feasibility
├── Study / protocol feasibility
├── Site feasibility
├── Evidence management
├── Scoring and recommendation
├── Blocker and mitigation workflow
├── Governance decisioning
├── Handoff to startup / CTMS / eTMF
└── Outcome tracking and model improvement
```

---

## 3. Core entities

| Entity | Description | Workbook source |
|---|---|---|
| `FeasibilityAssessment` | One end-to-end feasibility assessment for a protocol/version. | Feasibility_Intake |
| `Study` | Protocol master data and protocol-level assumptions. | Study_Master |
| `ProgramFeasibilityItem` | Program-level process check, score and decision. | Program_Feasibility |
| `DocumentRequirement` | Required document and readiness status. | Document_Readiness |
| `Site` | Reusable site and PI profile. | Site_Master |
| `SiteCapabilityAssessment` | Site capability, infrastructure, digital and capacity assessment. | Site_Capability |
| `SitePerformanceProfile` | Historical enrollment, startup and quality performance. | Site_Performance |
| `ProtocolSiteAssessment` | Protocol-specific site recruitment and fit assessment. | Protocol_Specific |
| `EvidenceItem` | Evidence supporting a check, score, blocker or decision. | Evidence_Register |
| `BlockerMitigation` | Blocker, mitigation action and closure workflow. | Blocker_Mitigation |
| `SiteScore` | Derived score, recommendation and rank. | Scoring_Engine |
| `GovernanceDecision` | Review/approval decision and audit trail. | Governance_Decision |
| `HandoffPackage` | Downstream handoff package/status. | Handoff_Tracker |
| `IntegrationSource` | Source-system and refresh mapping. | Integration_Map |
| `ScoringConfig` | Weights, thresholds and controlled values. | Lists_Config |

---

## 4. Relational schema draft

### 4.1 `feasibility_assessment`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `assessment_id` | UUID/Text | Yes | Primary key. |
| `protocol_number` | Text | Yes | FK to Study. |
| `protocol_version` | Text | Yes | Locks assessment to protocol version. |
| `assessment_scope` | Enum/Text | Yes | Program, Protocol, Site, or combined scope. |
| `requested_by` | Text | Yes | Request originator. |
| `request_date` | Date | Yes | Intake date. |
| `target_decision_date` | Date | No | Used for cycle-time tracking. |
| `status` | Enum | Yes | Draft, In Progress, Ready for Governance, Approved, Deferred, Closed. |
| `overall_readiness` | Enum | Yes | Ready / Not ready. |
| `created_at` | Timestamp | Yes | Audit. |
| `updated_at` | Timestamp | Yes | Audit. |

### 4.2 `study`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `protocol_number` | Text | Yes | Natural key. |
| `protocol_version` | Text | Yes | Version key. |
| `protocol_title` | Text | Yes | Study title. |
| `indication` | Text | Yes | Disease/indication. |
| `phase` | Enum | Yes | Phase I/II/III/IV etc. |
| `target_enrollment` | Integer | Yes | Total enrollment target. |
| `recruitment_duration_months` | Integer | Yes | Recruitment window. |
| `target_active_sites` | Integer | Yes | Planned site count. |
| `target_randomizations_per_site_month` | Decimal | Yes | Scoring input. |
| `planned_countries` | JSON/Text | No | Planned country set. |
| `imaging_requirement` | Enum | No | None, CT, MRI, PET, Both, Other. |
| `lab_requirement` | Boolean | No | Central/local lab need. |
| `pharmacy_requirement` | Boolean | No | Pharmacy support need. |
| `ultracold_storage_required` | Boolean | No | Storage blocker input. |
| `digital_component_required` | Boolean | No | eCOA/eSource/DCT/device logic. |
| `diversity_objective` | Text | No | Diversity/access objective. |

### 4.3 `program_feasibility_item`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `program_item_id` | UUID/Text | Yes | Primary key. |
| `assessment_id` | UUID/Text | Yes | FK. |
| `item_name` | Text | Yes | Disease, country, epidemiology, competition, budget, vendor model, diversity/access. |
| `process_check` | Text | Yes | Specific check. |
| `required_evidence` | Text | Yes | Evidence needed. |
| `data_source_tool` | Text | Yes | Tool/source used. |
| `weight` | Decimal | Yes | Scoring weight. |
| `score` | Decimal | Yes | 1–5 score. |
| `rationale` | Text | No | Scoring rationale. |
| `hard_blocker` | Boolean | Yes | Program-level blocker. |
| `blocker_reason` | Text | Conditional | Required if blocker. |
| `mitigation_action` | Text | No | Mitigation. |
| `decision_output` | Text | Yes | Feasible / with mitigation / not feasible. |
| `handoff_target` | Text | No | Portfolio, protocol optimization, vendor strategy, country/site planning. |
| `owner` | Text | Yes | Functional owner. |

### 4.4 `document_requirement`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `document_requirement_id` | UUID/Text | Yes | Primary key. |
| `assessment_id` | UUID/Text | Yes | FK. |
| `document_name` | Text | Yes | Protocol, ICF, lab manual, pharmacy manual, imaging charter, CRF/eCRF, etc. |
| `gate_stage` | Enum | Yes | Protocol-specific, final selection, startup. |
| `required_for_final_selection` | Boolean | Yes | Gate input. |
| `status` | Enum | Yes | Missing, Draft, Final, Approved, Not applicable. |
| `owner` | Text | Yes | Document owner. |
| `source_location` | Text | No | eTMF/shared drive/document link. |
| `available_flag` | Boolean | Derived | Derived from status. |
| `version_date` | Date | No | Version/currency. |

### 4.5 `site`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `site_id` | Text | Yes | Primary key. |
| `site_name` | Text | Yes | Site name. |
| `country` | Text | Yes | Site country. |
| `city` | Text | No | City. |
| `site_type` | Enum | No | Academic, community, private, etc. |
| `pi_id` | Text | Recommended | Future investigator master link. |
| `pi_name` | Text | No | PI name. |
| `specialty` | Text | No | Specialty. |
| `prior_sponsor_experience` | Boolean | No | Strategic score input. |
| `preferred_site_flag` | Boolean | No | Strategic score input. |
| `diversity_access_rating` | Enum | No | High/Medium/Low. |
| `local_irb_median_days` | Integer | No | Startup risk. |
| `contract_template_acceptance` | Enum | No | Yes/Partial/No. |
| `current_active_competing_studies` | Integer | No | Recruitment competition. |
| `contact_status` | Enum | No | Outreach status. |
| `source_system` | Text | No | CTMS, vendor, manual. |

### 4.6 `site_capability_assessment`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `capability_assessment_id` | UUID/Text | Yes | Primary key. |
| `assessment_id` | UUID/Text | Yes | FK. |
| `site_id` | Text | Yes | FK. |
| `dedicated_crc` | Enum | No | Yes/Partial/No. |
| `crc_fte_available` | Decimal | No | Capacity input. |
| `pi_availability` | Enum | No | High/Medium/Low. |
| `pharmacy_available` | Boolean | No | Blocker if required and false. |
| `storage_capability` | Enum | No | Room temp, 2–8C, -20C, -80C, LN2. |
| `centrifuge_available` | Boolean | No | Lab/sample processing. |
| `sample_processing` | Enum | No | Yes/Partial/No. |
| `imaging_capability` | Enum | No | None, CT, MRI, PET, Both. |
| `central_lab_shipping` | Boolean | No | Blocker if required and false. |
| `edc_experience` | Enum | No | High/Medium/Low. |
| `esource_ready` | Enum | No | Yes/Partial/No. |
| `remote_monitoring_ready` | Enum | No | Yes/Partial/No. |
| `weekend_coverage` | Enum | No | Yes/Partial/No. |
| `infrastructure_score` | Decimal | Derived | 1–5. |
| `digital_score` | Decimal | Derived | 1–5. |
| `capacity_score` | Decimal | Derived | 1–5. |
| `hard_blocker` | Boolean | Derived | Capability blocker. |
| `hard_blocker_reason` | Text | Conditional | Required if blocker. |

### 4.7 `protocol_site_assessment`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `protocol_site_assessment_id` | UUID/Text | Yes | Primary key. |
| `assessment_id` | UUID/Text | Yes | FK. |
| `protocol_number` | Text | Yes | FK. |
| `protocol_version` | Text | Yes | Version lock. |
| `site_id` | Text | Yes | FK. |
| `estimated_total_patients` | Integer | No | Patient pool. |
| `estimated_eligible_patients` | Integer | Yes | Blocks if zero. |
| `expected_screenings_per_month` | Decimal | No | Recruitment funnel. |
| `expected_randomizations_per_month` | Decimal | Yes | Patient access scoring input. |
| `expected_screen_failure_pct` | Decimal | No | Risk input. |
| `expected_dropout_pct` | Decimal | No | Risk input. |
| `competing_trials_same_population` | Integer | No | Competition. |
| `referral_network` | Enum | No | Yes/Partial/No. |
| `recruitment_plan` | Enum | No | Yes/Partial/No. |
| `site_interest` | Enum | Yes | High/Medium/Low/Declined. |
| `patient_estimate_confidence` | Enum | Yes | High/Medium/Low. |
| `procedure_fit` | Enum | Yes | Full/Partial/No. |
| `lab_fit` | Enum | No | Yes/Partial/No. |
| `pharmacy_fit` | Enum | No | Yes/Partial/No. |
| `imaging_fit` | Enum | No | Yes/Partial/No. |
| `patient_access_score` | Decimal | Derived | 1–5. |
| `protocol_fit_score` | Decimal | Derived | 1–5. |
| `hard_blocker` | Boolean | Derived | Zero eligible, no procedure fit, declined. |
| `hard_blocker_reason` | Text | Conditional | Required if blocker. |

### 4.8 `site_performance_profile`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `performance_profile_id` | UUID/Text | Yes | Primary key. |
| `site_id` | Text | Yes | FK. |
| `prior_trials_same_indication` | Integer | No | Historical relevance. |
| `historic_target_enrollment` | Integer | No | Historical target. |
| `historic_actual_enrollment` | Integer | No | Historical actual. |
| `enrollment_achievement_pct` | Decimal | Derived | Actual / target. |
| `startup_cycle_days` | Integer | No | Startup speed. |
| `contract_cycle_days` | Integer | No | Contract speed. |
| `budget_cycle_days` | Integer | No | Budget speed. |
| `screen_failure_pct` | Decimal | No | Recruitment/quality risk. |
| `dropout_pct` | Decimal | No | Retention risk. |
| `major_protocol_deviation_pct` | Decimal | No | Quality risk. |
| `enrollment_score` | Decimal | Derived | 1–5. |
| `quality_score` | Decimal | Derived | 1–5. |
| `performance_score` | Decimal | Derived | 1–5. |
| `startup_readiness_score` | Decimal | Derived | 1–5. |

### 4.9 `evidence_item`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `evidence_id` | UUID/Text | Yes | Primary key. |
| `assessment_id` | UUID/Text | Yes | FK. |
| `assessment_level` | Enum | Yes | Program, Study/Protocol, Site, Cross-cutting. |
| `linked_object_type` | Enum | Yes | Program item, document, site, blocker, decision, handoff. |
| `linked_object_id` | Text | Yes | Link to source object. |
| `feasibility_area` | Text | Yes | Feasibility area. |
| `process_check` | Text | Yes | Supported process check. |
| `required_evidence` | Text | Yes | Evidence expectation. |
| `evidence_type` | Enum | Yes | Document, data extract, survey, metric, vendor intelligence, note. |
| `source_system_tool` | Text | Yes | Source/tool. |
| `source_link_location` | Text | No | URL/path/reference. |
| `evidence_owner` | Text | Yes | Owner. |
| `version_date` | Date | Yes | Currency. |
| `status` | Enum | Yes | Available, Pending, Expired, Rejected, Not applicable. |
| `confidence` | Enum | Yes | High/Medium/Low. |
| `attachment_ref` | Text | No | Supporting reference. |
| `decision_dependency` | Text | No | Decision relying on evidence. |

### 4.10 `blocker_mitigation`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `blocker_id` | UUID/Text | Yes | Primary key. |
| `assessment_id` | UUID/Text | Yes | FK. |
| `assessment_level` | Enum | Yes | Program, Study/Protocol, Site. |
| `linked_object_type` | Enum | Yes | Site, program item, document, protocol check. |
| `linked_object_id` | Text | Yes | Linked object. |
| `feasibility_item` | Text | Yes | Item that generated blocker. |
| `blocker_type` | Enum | Yes | Capability, document, recruitment, quality, financial, vendor, regulatory. |
| `severity` | Enum | Yes | High/Medium/Low. |
| `triggering_rule` | Text | Yes | Rule or formula. |
| `blocker_reason` | Text | Yes | Explanation. |
| `mitigation_action` | Text | Yes | Required action. |
| `mitigation_owner` | Text | Yes | Owner. |
| `due_date` | Date | No | Target closure. |
| `status` | Enum | Yes | Open, In progress, Mitigated, Accepted risk, Closed. |
| `reassessment_date` | Date | No | Recheck date. |
| `decision_impact` | Text | Yes | Defer / Do not select / Select with mitigation. |

### 4.11 `site_score`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `site_score_id` | UUID/Text | Yes | Primary key. |
| `assessment_id` | UUID/Text | Yes | FK. |
| `site_id` | Text | Yes | FK. |
| `hard_blocker` | Boolean | Derived | Capability/protocol blocker. |
| `blocker_reason` | Text | Conditional | Required if blocker. |
| `patient_access_score` | Decimal | Derived | From protocol assessment. |
| `protocol_fit_score` | Decimal | Derived | From protocol assessment. |
| `performance_score` | Decimal | Derived | From performance profile. |
| `startup_score` | Decimal | Derived | From performance profile. |
| `capacity_score` | Decimal | Derived | From capability assessment. |
| `strategic_score` | Decimal | Derived | From site profile. |
| `weighted_score` | Decimal | Derived | Composite score. |
| `recommendation` | Enum | Derived | Select, backup/select with mitigation, further review, do not select, deferred. |
| `rank` | Integer | Derived | Site rank. |
| `mitigation_notes` | Text | Derived/manual | Action note. |

### 4.12 `governance_decision`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `decision_id` | UUID/Text | Yes | Primary key. |
| `assessment_id` | UUID/Text | Yes | FK. |
| `decision_stage` | Enum | Yes | Intake, program review, protocol review, site selection, final approval. |
| `linked_object_type` | Enum | No | Program item, site, assessment, handoff. |
| `linked_object_id` | Text | No | Linked object. |
| `decision_recommendation` | Text | Yes | Recommendation under review. |
| `approval_status` | Enum | Yes | Pending, approved, rejected, deferred. |
| `decision_owner` | Text | Yes | Owner. |
| `approved_by` | Text | No | Approver. |
| `approval_date` | Date | No | Approval timestamp. |
| `decision_rationale` | Text | Yes | Audit. |
| `required_follow_up` | Text | No | Action. |
| `handoff_target` | Text | No | Downstream process/system. |

### 4.13 `handoff_package`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `handoff_id` | UUID/Text | Yes | Primary key. |
| `assessment_id` | UUID/Text | Yes | FK. |
| `site_id` | Text | Yes | FK. |
| `recommendation` | Enum | Yes | From SiteScore. |
| `approval_status` | Enum | Yes | From GovernanceDecision. |
| `handoff_target_system` | Text | Conditional | Required if selected/backup. |
| `handoff_package` | Text | Conditional | Site selection, startup or mitigation package. |
| `handoff_owner` | Text | Conditional | Owner. |
| `handoff_status` | Enum | Yes | Not ready, ready, sent, accepted, closed. |
| `handoff_date` | Date | No | Sent date. |
| `ctms_update_status` | Enum | No | Pending, updated, not applicable. |
| `etmf_package_ref` | Text | No | eTMF reference. |
| `startup_ssu_status` | Enum | No | Pending intake, active, closed, deferred. |
| `last_updated` | Timestamp | Yes | Audit. |
| `comments` | Text | No | Notes. |

---

## 5. Scoring service model

### 5.1 Program score

```text
program_weighted_score = SUM(item.weight * item.score) / SUM(item.weight)

program_blocker_gate =
  "Blocker present" if any item.hard_blocker = true
  else "No blocker"

program_decision =
  "Program not feasible" if blocker present
  else "Program feasible" if score >= program_select_threshold
  else "Further review with mitigation" if score >= program_review_threshold
  else "Program not feasible"
```

### 5.2 Site capability blockers

```text
capability_hard_blocker = true if:
  study.pharmacy_requirement = true AND site.pharmacy_available != true
  OR study.lab_requirement = true AND site.central_lab_shipping != true
  OR study.imaging_requirement != "None" AND site.imaging_capability = "None"
  OR study.ultracold_storage_required = true AND site.storage_capability NOT IN ["-80C", "LN2"]
```

### 5.3 Protocol-specific blockers

```text
protocol_site_hard_blocker = true if:
  estimated_eligible_patients = 0
  OR procedure_fit = "No"
  OR site_interest = "Declined"
```

### 5.4 Site weighted score

```text
weighted_score =
  patient_access_score * weight.patient_access
  + protocol_fit_score * weight.protocol_fit
  + performance_score * weight.performance
  + startup_score * weight.startup
  + capacity_score * weight.capacity
  + strategic_score * weight.strategic
```

### 5.5 Final recommendation

```text
if final_document_gate = "No":
    recommendation = "Deferred - docs incomplete"
elif hard_blocker = true:
    recommendation = "Do not select"
elif weighted_score >= select_threshold:
    recommendation = "Select"
elif weighted_score >= backup_threshold:
    recommendation = "Backup / select with mitigation"
elif weighted_score >= review_threshold:
    recommendation = "Further review"
else:
    recommendation = "Do not select"
```

---

## 6. REST API draft

### 6.1 Assessment APIs

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/assessments` | Create feasibility assessment. |
| `GET` | `/api/assessments/{assessment_id}` | Retrieve full assessment. |
| `PATCH` | `/api/assessments/{assessment_id}` | Update intake/status. |
| `GET` | `/api/assessments/{assessment_id}/readiness` | Get program/document/governance readiness. |
| `POST` | `/api/assessments/{assessment_id}/recalculate` | Recalculate gates, scores and recommendations. |

### 6.2 Study and program APIs

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/studies/{protocol_number}` | Retrieve study master. |
| `POST` | `/api/studies` | Create/import study. |
| `PATCH` | `/api/studies/{protocol_number}` | Update study assumptions. |
| `GET` | `/api/assessments/{assessment_id}/program-feasibility` | List program feasibility items. |
| `PUT` | `/api/assessments/{assessment_id}/program-feasibility` | Upsert program feasibility items. |
| `GET` | `/api/assessments/{assessment_id}/program-decision` | Get program score/gate/decision. |

### 6.3 Document APIs

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/assessments/{assessment_id}/documents` | List document readiness. |
| `POST` | `/api/assessments/{assessment_id}/documents` | Add document requirement. |
| `PATCH` | `/api/documents/{document_requirement_id}` | Update document status/source/version. |
| `GET` | `/api/assessments/{assessment_id}/document-gates` | Return protocol and final selection gates. |

### 6.4 Site APIs

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/sites` | Search/list sites. |
| `GET` | `/api/sites/{site_id}` | Retrieve site profile. |
| `POST` | `/api/sites` | Create/import site. |
| `PATCH` | `/api/sites/{site_id}` | Update site master data. |
| `GET` | `/api/assessments/{assessment_id}/sites` | List candidate sites in assessment. |
| `POST` | `/api/assessments/{assessment_id}/sites/{site_id}` | Add site to assessment. |

### 6.5 Site assessment APIs

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/assessments/{assessment_id}/sites/{site_id}/capability` | Retrieve site capability assessment. |
| `PUT` | `/api/assessments/{assessment_id}/sites/{site_id}/capability` | Save site capability assessment. |
| `GET` | `/api/assessments/{assessment_id}/sites/{site_id}/performance` | Retrieve performance profile. |
| `PUT` | `/api/assessments/{assessment_id}/sites/{site_id}/performance` | Save/import performance profile. |
| `GET` | `/api/assessments/{assessment_id}/sites/{site_id}/protocol-fit` | Retrieve protocol-specific assessment. |
| `PUT` | `/api/assessments/{assessment_id}/sites/{site_id}/protocol-fit` | Save protocol-specific assessment. |

### 6.6 Evidence, blocker, decision and handoff APIs

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/assessments/{assessment_id}/evidence` | List evidence. |
| `POST` | `/api/assessments/{assessment_id}/evidence` | Add evidence. |
| `PATCH` | `/api/evidence/{evidence_id}` | Update evidence status/confidence/link. |
| `GET` | `/api/assessments/{assessment_id}/blockers` | List blockers. |
| `POST` | `/api/assessments/{assessment_id}/blockers` | Add manual blocker. |
| `PATCH` | `/api/blockers/{blocker_id}` | Update mitigation/status. |
| `GET` | `/api/assessments/{assessment_id}/scores` | Get site scores and recommendations. |
| `POST` | `/api/assessments/{assessment_id}/decisions` | Record governance decision. |
| `GET` | `/api/assessments/{assessment_id}/handoffs` | List handoff packages. |
| `PATCH` | `/api/handoffs/{handoff_id}` | Update handoff status/system refs. |

---

## 7. Example JSON payloads

### 7.1 Create assessment

```json
{
  "protocol_number": "PROTO-001",
  "protocol_version": "v0.3",
  "assessment_scope": "Program + Protocol + Site",
  "requested_by": "Clinical Operations",
  "request_date": "2026-04-18",
  "target_decision_date": "2026-05-15"
}
```

### 7.2 Program feasibility item

```json
{
  "item_name": "Country / region feasibility",
  "process_check": "Compare planned countries by regulatory path, site density, patient access, startup timelines and competing trials.",
  "required_evidence": "Country feasibility matrix and country risk log",
  "data_source_tool": "Trial intelligence, CTMS history, CRO input, regulatory intelligence",
  "weight": 0.15,
  "score": 4,
  "hard_blocker": false,
  "decision_output": "Feasible with monitoring",
  "handoff_target": "Country/site planning"
}
```

### 7.3 Evidence item

```json
{
  "assessment_level": "Site",
  "linked_object_type": "ProtocolSiteAssessment",
  "linked_object_id": "S001",
  "feasibility_area": "Site Feasibility",
  "process_check": "Local patient pool and recruitment evidence",
  "required_evidence": "EHR count or site-confirmed eligible patient estimate",
  "evidence_type": "Site questionnaire",
  "source_system_tool": "Feasibility survey portal",
  "source_link_location": "survey://response/12345",
  "evidence_owner": "Feasibility Lead",
  "version_date": "2026-04-18",
  "status": "Available",
  "confidence": "High",
  "decision_dependency": "Site selection recommendation"
}
```

### 7.4 Blocker mitigation

```json
{
  "linked_object_type": "Site",
  "linked_object_id": "S003",
  "feasibility_item": "Storage capability",
  "blocker_type": "Capability",
  "severity": "High",
  "triggering_rule": "Ultra-cold storage required and site lacks -80C or LN2",
  "blocker_reason": "Ultra-cold storage missing",
  "mitigation_action": "Confirm sponsor-supplied storage option or exclude site",
  "mitigation_owner": "Clinical Operations",
  "due_date": "2026-05-01",
  "status": "Open",
  "decision_impact": "Do not select until mitigated"
}
```

---

## 8. Event model

| Event | Trigger | Consumer |
|---|---|---|
| `assessment.created` | New feasibility request | Feasibility workflow |
| `study.updated` | Protocol assumptions changed | Scoring service |
| `document.status_updated` | Document readiness changes | Gate service |
| `site.added_to_assessment` | Candidate site added | Site workflow |
| `site.capability_updated` | Capability response received | Blocker/scoring service |
| `protocol_site.updated` | Site protocol-fit response received | Blocker/scoring service |
| `score.recalculated` | Scoring run completes | Dashboard/governance |
| `blocker.created` | Hard blocker detected/manual blocker added | Mitigation workflow |
| `blocker.closed` | Mitigation closed | Governance/scoring |
| `decision.approved` | Governance approval | Handoff workflow |
| `handoff.ready` | Selected site ready for startup | CTMS/eTMF/SSU integration |
| `handoff.completed` | Downstream systems updated | Audit/reporting |

---

## 9. Role model

| Role | Permissions |
|---|---|
| Feasibility Lead | Create assessments, manage sites, run scoring, prepare recommendations. |
| Clinical Operations | Update operational feasibility, site capability, startup handoff. |
| Medical / Scientific Lead | Review protocol design, endpoints, eligibility and patient pathway feasibility. |
| Regulatory / Country Lead | Update country feasibility and regulatory assumptions. |
| Data / Digital Lead | Update digital/data-system feasibility and integration requirements. |
| Vendor / Outsourcing Lead | Update vendor/CRO operating model feasibility. |
| Finance / Contracting | Update budget, CTA and contracting feasibility. |
| Quality / Compliance | Review CTQ, audit/inspection, data integrity and GCP evidence. |
| Governance Approver | Approve, defer or reject feasibility recommendations. |
| Read-only Reviewer | View dashboard, evidence and decision audit trail. |

---

## 10. MVP implementation sequence

### MVP 1 — Excel parity
1. Implement Study, Site, Document, Capability, Performance and ProtocolSiteAssessment entities.
2. Implement scoring config and scoring service.
3. Produce the same outputs as the workbook: weighted score, recommendation, rank, blockers and gates.

### MVP 2 — Evidence and workflow
1. Add EvidenceItem as mandatory traceability layer.
2. Add BlockerMitigation workflow.
3. Add GovernanceDecision workflow.
4. Add HandoffPackage workflow.

### MVP 3 — Integrations
1. CTMS import/export for Study and Site.
2. eTMF/document metadata feed for DocumentRequirement.
3. Survey/site portal API for site capability and protocol-specific responses.
4. EDC/startup/contracting import for performance metrics.
5. Optional vendor-intelligence feed for trial landscape/site intelligence.

### MVP 4 — Learning loop
1. Add outcome tracking for predicted vs actual startup and enrollment.
2. Calibrate scores/weights based on actual outcomes.
3. Add explainability: why a site was selected, deferred or rejected.
4. Add scenario planning for country/site/enrollment strategy.
