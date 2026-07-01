# Clinical Trial Feasibility POC v2 — Sheet-by-Sheet Data Dictionary

Generated: 2026-04-18

## 1. Purpose

This data dictionary documents the updated feasibility workbook and maps each sheet to the target operating model:

`Feasibility Area → Process Check → Required Evidence → Data Source / Tool → Scoring Rule → Blocker / Mitigation → Decision Output → Handoff Target`

The workbook now supports Program, Study/Protocol, and Site feasibility, plus evidence traceability, blocker mitigation, governance decisioning, and handoff tracking.

---

## 2. Global keys and joins

| Key | Required | Used in | Purpose |
|---|---:|---|---|
| `assessment_id` | Yes | Feasibility_Intake, Governance_Decision | Unique feasibility assessment instance. |
| `protocol_number` | Yes | Study_Master, Feasibility_Intake, Governance_Decision | Main study identifier. |
| `protocol_version` | Yes | Study_Master, Document_Readiness, Protocol_Specific | Keeps feasibility tied to a specific protocol version. |
| `site_id` | Yes for site-level data | Site_Master, Site_Capability, Site_Performance, Protocol_Specific, Evidence_Register, Blocker_Mitigation, Scoring_Engine, Handoff_Tracker | Stable site-level join key. |
| `evidence_id` | Yes for evidence rows | Evidence_Register | Traceability key for supporting evidence. |
| `blocker_id` | Yes for blocker rows | Blocker_Mitigation | Tracks blocker lifecycle. |
| `decision_id` | Recommended | Governance_Decision | Tracks governance decision history. |
| `handoff_id` | Recommended | Handoff_Tracker | Tracks downstream handoff package/status. |

Recommended compound keys:
- `protocol_number + protocol_version + site_id` for protocol-specific site assessment.
- `assessment_id + site_id` for site decision and handoff outputs.
- `linked_object_id + process_check + evidence_id` for evidence traceability.

---

## 3. Workbook sheet inventory

| Sheet | Purpose | Grain | Main key | Role |
|---|---|---|---|---|
| Overview | Workbook guidance and summary orientation | Static | N/A | User guide |
| Feasibility_Intake | Captures feasibility request metadata | One assessment | `assessment_id` | Intake control |
| Framework_Map | Maps every feasibility item to process/evidence/source/scoring/handoff | One check row | `feasibility_area + specific_item` | Process model |
| Lists_Config | Dropdowns, weights, thresholds | Config item | Config label | Control logic |
| Study_Master | Study-level protocol assumptions and gates | One study/protocol | `protocol_number` | Study setup |
| Program_Feasibility | Program-level feasibility scoring | One program check | `program_item` | Program gate |
| Document_Readiness | Required documents and readiness gates | One document requirement | `document_name` | Document gate |
| Site_Master | Reusable site and PI profile | One site | `site_id` | Site master |
| Site_Capability | Operational, facility, digital and capacity readiness | One site | `site_id` | Capability + blocker logic |
| Site_Performance | Historical enrollment, startup and quality metrics | One site | `site_id` | Performance scoring |
| Protocol_Specific | Site-specific protocol fit and recruitment estimate | One site per protocol | `protocol_number + version + site_id` | Protocol fit scoring |
| Evidence_Register | Evidence object register | One evidence object | `evidence_id` | Traceability |
| Blocker_Mitigation | Blocker and mitigation workflow | One blocker | `blocker_id` | Issue management |
| Scoring_Engine | Final site score, rank and recommendation | One site | `site_id` | Decision engine |
| Governance_Decision | Decision review and approval | One decision row | `assessment_id + decision_stage` | Governance |
| Handoff_Tracker | Downstream handoff status | One site handoff | `site_id` | Startup / CTMS / eTMF handoff |
| Summary_Dashboard | KPI and recommendation dashboard | Aggregated | N/A | Executive view |
| Integration_Map | Source system and dependency mapping | One data object/group | `data_object` | Integration design |
| Sources | Reference URLs and relevance | One source | `source` | Source register |

---

## 4. Sheet-level data dictionary

### 4.1 Feasibility_Intake

| Field | Type | Role | Source / owner | Notes |
|---|---|---|---|---|
| Assessment ID | Text/formula | Derived key | Study_Master / future assessment service | Generated in POC; should be service-generated in product. |
| Protocol number | Text/formula | Linked input | Study_Master / CTMS | Main study ID. |
| Protocol title | Text/formula | Linked input | Study_Master / CTMS | Study title. |
| Indication | Text/formula | Linked input | Study_Master / medical planning | Feeds indication context. |
| Requested by | Text | Input | Feasibility lead / study team | Intake originator. |
| Request date | Date | Input | Feasibility lead | Intake timestamp. |
| Target decision date | Date | Input | Portfolio / study team | Used for cycle-time control. |
| Assessment scope | Controlled text | Input | Feasibility lead | Program + Protocol + Site, or partial scope. |
| Current program gate | Formula | Output | Study_Master / Program_Feasibility | Shows program readiness. |
| Current document gates | Formula | Output | Study_Master / Document_Readiness | Shows protocol/final document readiness. |
| Overall readiness | Formula | Output | Study_Master | Ready / not ready for governance. |

### 4.2 Framework_Map

| Field | Type | Role | Notes |
|---|---|---|---|
| Feasibility Area | Controlled text | Classification | Program, Study/Protocol, Site, Cross-cutting. |
| Specific Item | Text | Feasibility item | Example: country feasibility, PI qualification. |
| Process Check | Text | Process definition | What is checked. |
| Required Evidence | Text | Evidence requirement | What must exist to support the check. |
| Data Source / Tool | Text | Source mapping | CTMS, EDC, eTMF, survey, vendor intelligence, RWD, etc. |
| Scoring Rule | Text | Decision logic | How the item contributes to scoring/gating. |
| Blocker / Mitigation | Text | Risk logic | What creates blocker and what mitigation is expected. |
| Decision Output | Text | Output | Feasible, review, reject, select, defer, etc. |
| Handoff Target | Text | Downstream process | Startup, CTMS, eTMF, governance, protocol optimization, vendor management. |

### 4.3 Lists_Config

| Config group | Used by | Purpose |
|---|---|---|
| Yes/No/Partial lists | Most input tabs | Controlled values for reliable formulas. |
| Confidence list | Evidence_Register, Protocol_Specific | Evidence and patient estimate confidence. |
| Blocker status list | Blocker_Mitigation | Mitigation workflow. |
| Approval status list | Governance_Decision, Handoff_Tracker | Governance and handoff workflow. |
| Handoff status list | Handoff_Tracker | Handoff execution tracking. |
| Severity list | Blocker_Mitigation | Risk prioritization. |
| Decision stage list | Governance_Decision | Governance workflow stages. |
| Evidence status list | Evidence_Register | Evidence readiness/currency. |
| Scoring weights | Scoring_Engine | Composite site score calculation. |
| Thresholds | Program_Feasibility, Scoring_Engine | Recommendation and gate thresholds. |

### 4.4 Study_Master

| Field group | Role | Downstream dependency |
|---|---|---|
| Protocol identifiers and title | Input/master data | Feasibility_Intake, Governance_Decision |
| Indication, phase, target enrollment, recruitment duration, active site target | Input/study assumptions | Program_Feasibility, Protocol_Specific, Scoring_Engine |
| Target randomizations/site/month | Scoring input | Protocol_Specific patient access score |
| Imaging, lab, pharmacy, ultra-cold storage requirements | Blocker inputs | Site_Capability blocker logic |
| Digital component and diversity objective | Feasibility inputs | Digital feasibility and diversity/access checks |
| Protocol-specific document gate | Formula/gate | Scoring_Engine, Summary_Dashboard, Governance_Decision |
| Final selection document gate | Formula/gate | Scoring_Engine recommendation override |
| Program gate | Formula/gate | Governance readiness |
| Overall governance readiness | Formula/output | Governance_Decision |

### 4.5 Program_Feasibility

| Field | Type | Role | Notes |
|---|---|---|---|
| Program weighted score | Formula | Output | Weighted average of program feasibility items. |
| Program blocker gate | Formula | Gate | Blocker present / no blocker. |
| Program decision | Formula | Output | Program feasible, further review with mitigation, or not feasible. |
| Program item | Text | Process check | Disease landscape, country/region, epidemiology/geography, competition, portfolio budget/timeline, vendor/CRO model, diversity/access. |
| Evidence / documentation | Text | Required evidence | Landscape, country matrix, epi assumptions, trial competition, cost/timeline, vendor assessment, diversity plan. |
| Data source / tool | Text | Source mapping | CTMS, portfolio planning, finance, RWD/EHR, regulatory intelligence, vendor intelligence. |
| Weight | Number | Scoring control | Relative importance. |
| Score | Number | Input | 1–5 score. |
| Rationale | Text | Evidence narrative | Why the score was assigned. |
| Evidence ID | Text | Traceability | Link to Evidence_Register. |
| Hard blocker | Yes/No | Gate | Blocks program if Yes. |
| Blocker reason | Text | Required if blocker | Explanation. |
| Mitigation action | Text | Action | Required response. |
| Decision output | Text | Output | Feasible / with mitigation / not feasible. |
| Handoff target | Text | Downstream | Portfolio, protocol optimization, vendor strategy, country/site planning. |
| Owner | Text | Accountability | Business owner. |
| Weighted contribution | Formula | Derived score | Weight × score. |

### 4.6 Document_Readiness

| Field | Role | Notes |
|---|---|---|
| Protocol-specific feasibility ready? | Formula/gate | Yes if all protocol-specific required docs are available. |
| Final selection ready? | Formula/gate | Yes if all final-selection required docs are available. |
| Document name | Evidence object | Protocol, I/E criteria, SOA, lab manual, pharmacy manual, imaging charter, budget assumptions, recruitment strategy, CRF/eCRF. |
| Gate stage | Process gate | Protocol-specific or final selection. |
| Required for final selection | Gate input | Determines final recommendation readiness. |
| Status | Input | Missing, draft available, final available, approved, not applicable. |
| Owner | Accountability | Document owner. |
| Source location | Evidence pointer | eTMF/shared drive/document management reference. |
| Available flag | Formula | Used by document gates. |

### 4.7 Site_Master

| Field group | Role | Notes |
|---|---|---|
| Site ID, site name, country, city | Master data | Core site identity and geography. |
| Site type, PI name, specialty | Master data | Site/PI suitability context. |
| Prior sponsor experience, preferred site flag, diversity access rating | Strategic scoring inputs | Feed strategic score. |
| Local IRB median days, contract template acceptance, active competing studies | Startup/recruitment risk inputs | Useful for startup and competition review. |
| Contact status | Workflow | Outreach status. |
| Source system | Data lineage | CTMS, vendor, manual source. |
| Strategic score | Formula | Derived from sponsor experience, preferred site, diversity access. |

### 4.8 Site_Capability

| Field group | Role | Notes |
|---|---|---|
| CRC support, CRC FTE, PI availability | Capacity inputs | Feed capacity score. |
| Pharmacy, storage, centrifuge, sample processing, imaging, central lab shipping | Facility/infrastructure inputs | Feed infrastructure score and hard blockers. |
| EDC experience, eSource readiness, remote monitoring readiness | Digital inputs | Feed digital score. |
| Weekend coverage | Operational readiness | Site capacity/readiness. |
| Infrastructure score | Formula | Infrastructure readiness. |
| Digital score | Formula | Digital readiness. |
| Capacity score | Formula | Site capacity. |
| Hard blocker | Formula/gate | Triggered by required protocol capabilities missing. |
| Hard blocker reason | Formula | Explains blocker. |

### 4.9 Site_Performance

| Field group | Role | Notes |
|---|---|---|
| Prior trials same indication | Input | Historical relevance. |
| Historic target and actual enrollment | Input | Enrollment performance. |
| Enrollment achievement % | Formula | Actual / target. |
| Startup, contract, budget cycle days | Input | Startup speed. |
| Screen failure, dropout, major protocol deviation % | Input | Quality/recruitment risk. |
| Enrollment score | Formula | Score from enrollment achievement. |
| Quality score | Formula | Score from screen failure, dropout, deviation rates. |
| Performance score | Formula | Combined enrollment/quality score. |
| Startup readiness score | Formula | Based on startup/contract/budget cycle times. |

### 4.10 Protocol_Specific

| Field group | Role | Notes |
|---|---|---|
| Estimated total and eligible patients | Recruitment input | Eligible patients = blocker input. |
| Expected screenings/randomizations per month | Recruitment input | Feeds patient access score. |
| Expected screen failure/dropout | Risk input | Recruitment/retention risk. |
| Competing trials same population | Competition input | Penalizes patient access. |
| Referral network and recruitment plan | Recruitment evidence | Supports recruitment confidence. |
| Site interest and patient estimate confidence | Confidence/workflow input | Low/declined interest affects score/blocker. |
| Procedure, lab, pharmacy, imaging fit | Protocol fit inputs | Feed protocol fit score and blocker logic. |
| Patient access score | Formula | Site-specific recruitment potential score. |
| Protocol fit score | Formula | Operational/procedure fit score. |
| Hard blocker | Formula/gate | No eligible patients, procedure mismatch, or declined interest. |
| Hard blocker reason | Formula | Explains blocker. |

### 4.11 Evidence_Register

| Field | Role | Notes |
|---|---|---|
| Evidence ID | Primary key | Unique evidence object. |
| Assessment level | Classification | Program, Study/Protocol, Site, Cross-cutting. |
| Linked object ID | Join key | Site ID, program item, document, blocker, decision, etc. |
| Feasibility area / process check | Traceability | Maps evidence to feasibility logic. |
| Required evidence | Requirement | What evidence is expected. |
| Evidence type | Classification | Document, survey, data extract, system metric, vendor intelligence, meeting note. |
| Source system / tool | Source | CTMS, eTMF, EDC, QMS, vendor source, survey portal. |
| Source link / location | Evidence pointer | URL/path/reference. |
| Evidence owner | Accountability | Owner of evidence validity. |
| Version / date | Version control | Evidence currency. |
| Status | Evidence workflow | Available, pending, expired, rejected, not applicable. |
| Confidence | Evidence quality | High/Medium/Low. |
| Attachment / ref | Supporting reference | Document ID, response ID, ticket, file ref. |
| Decision dependency | Impact | Which decision uses the evidence. |

### 4.12 Blocker_Mitigation

| Field | Role | Notes |
|---|---|---|
| Blocker ID | Primary key | Unique blocker object. |
| Assessment level | Classification | Program, Study/Protocol, Site. |
| Linked object ID | Join key | Site, program item, document, protocol check. |
| Feasibility item | Process item | What generated the blocker. |
| Blocker type | Classification | Capability, document, recruitment, quality, financial, vendor, regulatory, etc. |
| Severity | Risk priority | High/Medium/Low. |
| Triggering rule | Audit | Formula/business rule that triggered blocker. |
| Blocker reason | Explanation | Why blocked. |
| Mitigation action | Action | Required action to resolve. |
| Mitigation owner | Accountability | Owner. |
| Due date | Workflow | Target closure. |
| Status | Workflow | Open, in progress, mitigated, accepted risk, closed. |
| Re-assessment date | Workflow | When to re-check. |
| Decision impact | Output | Defer, do not select, select with mitigation, etc. |

### 4.13 Scoring_Engine

| Field | Role | Notes |
|---|---|---|
| Site ID, site name, country | Identity | Pulls site information. |
| Hard blocker and blocker reason | Gate/output | Combines capability and protocol-specific blockers. |
| Patient access score | Input score | From Protocol_Specific. |
| Protocol fit score | Input score | From Protocol_Specific. |
| Performance score | Input score | From Site_Performance. |
| Startup score | Input score | From Site_Performance. |
| Capacity score | Input score | From Site_Capability. |
| Strategic score | Input score | From Site_Master. |
| Weighted score | Formula | Composite site score using Lists_Config weights. |
| Recommendation | Formula/output | Deferred, select, backup/select with mitigation, further review, do not select. |
| Mitigation / notes | Output | Handoff/mitigation instruction. |
| Rank | Formula/output | Ranks eligible sites by score. |

### 4.14 Governance_Decision

| Field group | Role | Notes |
|---|---|---|
| Program, protocol document, final document and overall readiness gates | Gate view | Pull from Study_Master and related sheets. |
| Assessment ID and decision stage | Decision identity | Tracks decision row/stage. |
| Linked object ID | Traceability | Protocol, program item or site. |
| Decision recommendation | Output | Recommendation under review. |
| Decision owner, approval status, approved by, approval date | Governance workflow | Approval trail. |
| Decision rationale and required follow-up | Audit/action | Why decision was made and what remains open. |
| Handoff target | Downstream | Startup, CTMS, eTMF, protocol optimization, etc. |

### 4.15 Handoff_Tracker

| Field | Role | Notes |
|---|---|---|
| Site ID | Join key | Site-level handoff. |
| Recommendation | Source decision | From Scoring_Engine. |
| Approval status | Workflow | Pending/deferred/closed. |
| Handoff target system | Downstream target | Study Startup / CTMS / eTMF. |
| Handoff package | Package definition | Site selection package, startup package, mitigation closure package. |
| Handoff owner | Accountability | Responsible person/function. |
| Handoff status | Workflow | Ready, not ready, closed. |
| Handoff date | Execution date | Date of handoff. |
| CTMS update status | System update | Tracks CTMS completion. |
| eTMF package ref | Evidence pointer | Handoff package reference. |
| Startup / SSU status | Downstream workflow | Pending startup intake, pending document gate, pending blocker closure, closed. |
| Last updated | Audit | Timestamp. |
| Comments | Notes | Handoff comment. |

### 4.16 Summary_Dashboard

| KPI | Role | Notes |
|---|---|---|
| Candidate sites | Output | Count of candidate site rows. |
| Hard blockers | Output | Count of site blockers. |
| Selected / backup / deferred / rejected counts | Output | Recommendation mix. |
| Average and best weighted score | Output | Portfolio/site comparison. |
| Protocol-specific gate, final selection gate, program gate, overall readiness | Gate view | Executive status. |
| Handoff readiness counts | Output | Startup readiness view. |

### 4.17 Integration_Map

| Field | Role | Notes |
|---|---|---|
| Data object / field group | Integration object | What data group is integrated. |
| System of record | Source mapping | Authoritative system. |
| Upstream dependency | Dependency | What must exist before integration. |
| Integration method | Technical pattern | Manual, CSV, Power Query, API, service. |
| Refresh frequency | Cadence | Daily, weekly, per protocol version, per cycle. |
| Workbook target sheet | Target mapping | Where data lands. |
| Formula / logic dependency | Logic mapping | Which formulas depend on it. |
| Primary owner | Accountability | Data/system owner. |
| Key data-quality rule | Validation | Rule to enforce before scoring. |

---

## 5. Core gates and scoring dependencies

| Logic object | Inputs | Output |
|---|---|---|
| Protocol-specific document gate | Document_Readiness | Study_Master protocol gate |
| Final selection document gate | Document_Readiness | Study_Master final gate and Scoring_Engine recommendation override |
| Program feasibility gate | Program_Feasibility score + blockers | Study_Master program gate |
| Capability blocker | Study_Master requirements + Site_Capability | Site_Capability hard blocker |
| Protocol-specific blocker | Protocol_Specific patient/interest/procedure fields | Protocol_Specific hard blocker |
| Site weighted score | Protocol_Specific + Site_Performance + Site_Capability + Site_Master | Scoring_Engine weighted score/rank/recommendation |
| Handoff readiness | Scoring_Engine recommendation + governance/doc gates | Handoff_Tracker status |

---

## 6. Data-quality rules to enforce

| Rule | Applies to | Reason |
|---|---|---|
| No blank `site_id` | All site-level sheets | Prevent broken joins. |
| No duplicate `site_id` within one site-level sheet | Site_Master, Site_Capability, Site_Performance, Scoring_Engine | Prevent duplicate scoring. |
| `protocol_number + protocol_version + site_id` must be unique | Protocol_Specific | Prevent mixed protocol assumptions. |
| Required document status cannot be blank | Document_Readiness | Prevent false readiness. |
| If hard blocker = Yes, blocker reason is mandatory | Site_Capability, Protocol_Specific, Scoring_Engine | Auditability. |
| If blocker exists, mitigation row is mandatory | Blocker_Mitigation | Workflow closure. |
| Evidence owner/date required for decision-critical evidence | Evidence_Register | Data reliability. |
| Approval status required before handoff | Governance_Decision, Handoff_Tracker | Prevent premature startup handoff. |
| Handoff target and package required for selected sites | Handoff_Tracker | Complete downstream transfer. |

---

## 7. Recommended next workbook improvements

1. Add `Country_Feasibility` if country strategy becomes a first-class decision.
2. Add `Investigator_Master` if PI identity resolution is required.
3. Add `Scenario_Model` for country/site/enrollment scenario planning.
4. Add `Outcome_Tracking` to compare predicted vs actual startup, enrollment and quality.
5. Move scoring to a service layer after business sign-off; keep Excel as review/export layer.
