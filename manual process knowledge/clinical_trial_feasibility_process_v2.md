# Clinical Trial Feasibility Workbook v2 - Process Document

## 1. Purpose
This version upgrades the original protocol/site feasibility POC into a broader operating model that covers:

- **Program Feasibility**
- **Study / Protocol Feasibility**
- **Site Feasibility**
- **Cross-cutting controls** for evidence capture, blocker management, governance, and handoff

It aligns the workbook to the target execution pattern:

`Feasibility Area -> Process Check -> Required Evidence -> Data Source / Tool -> Scoring Rule -> Blocker / Mitigation -> Decision Output -> Handoff Target`

---

## 2. What changed in v2

### Added workbook layers
- **Program feasibility layer**
- **Structured evidence register**
- **Blocker mitigation workflow**
- **Governance / approval decision log**
- **Explicit handoff tracker**
- **Feasibility intake sheet**
- **Framework map** for the full taxonomy

### Existing logic retained
- document readiness gates
- site capability logic
- historical site performance logic
- protocol-specific fit logic
- weighted site recommendation engine

---

## 3. Workbook structure

| Sheet | Purpose |
|---|---|
| **Overview** | User instructions, color legend, and key outputs |
| **Feasibility_Intake** | Assessment request, scope, ownership, and timing |
| **Framework_Map** | Full end-to-end feasibility taxonomy and execution model |
| **Lists_Config** | Thresholds, weights, and dropdown lists |
| **Study_Master** | Study-level assumptions and gates |
| **Program_Feasibility** | Program-level scoring and blocker review |
| **Document_Readiness** | Required document gates |
| **Site_Master** | Reusable site and PI profile |
| **Site_Capability** | Infrastructure, digital, and capability checks |
| **Site_Performance** | Historical enrollment, startup, and quality metrics |
| **Protocol_Specific** | Study-specific site fit and patient-access inputs |
| **Evidence_Register** | Traceable evidence log with source, owner, and confidence |
| **Blocker_Mitigation** | Open blockers, actions, owners, due dates, and reassessment |
| **Scoring_Engine** | Weighted score, blocker override, recommendation, rank |
| **Governance_Decision** | Approval checkpoint and formal decision log |
| **Handoff_Tracker** | Startup / CTMS / eTMF handoff control |
| **Summary_Dashboard** | KPI summary, recommendation mix, handoff status, shortlist |
| **Integration_Map** | Source systems, dependencies, owners, data-quality rules |
| **Sources** | Public sources used to shape the workbook |

---

## 4. Core execution model

## 4.1 Feasibility intake
Capture:
- assessment ID
- request date
- requestor
- assessment owner
- scope level
- decision timeline
- governance forum

**Output:** assessment opened and scoped.

## 4.2 Program feasibility
Assess:
- disease / indication landscape
- country / region feasibility
- patient epidemiology and geography
- competitive trial landscape
- portfolio timeline and budget fit
- vendor / CRO / operating model feasibility
- diversity and access feasibility

**Output:** program feasible / further review / not feasible.

## 4.3 Study / protocol feasibility
Assess:
- protocol design and endpoints
- recruitable population
- patient pathway and screening logic
- participant burden
- CTQ and monitoring risks
- operational model
- data / digital feasibility
- document package readiness

**Output:** protocol-specific gate and final-selection gate.

## 4.4 Site feasibility
Assess:
- PI qualification and team expertise
- patient access and recruitment evidence
- referral network and competing trials
- facilities / staff / equipment / services
- startup readiness
- historical quality and performance
- financial / contracting feasibility
- qualification call / visit validation

**Output:** weighted recommendation by site.

## 4.5 Cross-cutting controls
Track:
- evidence capture
- blocker management
- governance approval
- handoff status

**Output:** decision traceability and startup-ready handoff.

---

## 5. Key formula logic

## 5.1 Study gates
**Study_Master**
- `B20` -> protocol-specific gate  
  `=IF(Document_Readiness!B2="Yes","Yes","No")`
- `B21` -> final site-selection gate  
  `=IF(Document_Readiness!B3="Yes","Yes","No")`
- `B22` -> program feasibility gate  
  `=IF(AND(Program_Feasibility!B4>=Lists_Config!B19,Program_Feasibility!E4="No blocker"),"Yes","No")`
- `B23` -> overall governance readiness  
  `=IF(AND(B20="Yes",B21="Yes",B22="Yes"),"Ready for governance review","Not ready")`

## 5.2 Program feasibility logic
**Program_Feasibility**
- `B4` -> weighted program score  
  `=ROUND(SUM(R7:R13)/SUM(I7:I13),2)`
- `E4` -> blocker gate  
  `=IF(COUNTIF(L7:L13,"Yes")>0,"Blocker present","No blocker")`
- `H4` -> program decision  
  if blockers exist -> **Program not feasible**  
  else if score >= program gate threshold -> **Program feasible**  
  else if score >= mitigation threshold -> **Further review with mitigation**  
  else -> **Program not feasible**

## 5.3 Site capability blocker logic
**Site_Capability**
Hard blockers fire if the study requires:
- pharmacy and the site lacks it
- central lab shipping and the site lacks it
- imaging and the site cannot support it
- ultra-cold storage and the site lacks `-80C` or `LN2`

## 5.4 Protocol-specific logic
**Protocol_Specific**
- patient access score uses:
  - expected randomizations per month
  - confidence
  - competition
  - site interest
- protocol fit score uses:
  - procedure fit
  - lab fit
  - pharmacy fit
  - imaging fit
  - recruitment plan
- hard blocker fires if:
  - no eligible patients
  - procedure mismatch
  - site declined

## 5.5 Final site recommendation
**Scoring_Engine**
- weighted score combines:
  - patient access
  - protocol fit
  - historic performance
  - startup readiness
  - site capacity
  - strategic value
- if final gate = `No`, recommendation = **Deferred - docs incomplete**
- if hard blocker = `Yes`, recommendation = **Do not select**
- otherwise threshold logic applies

---

## 6. Structured evidence model

The workbook now introduces **Evidence_Register** with the following control fields:

- `evidence_id`
- `assessment level`
- `linked object id`
- `feasibility area`
- `process check`
- `required evidence`
- `source system / tool`
- `source link / location`
- `evidence owner`
- `version / date`
- `status`
- `confidence`
- `decision dependency`
- `notes`

This allows decisions to be backed by traceable evidence rather than only workbook values.

---

## 7. Blocker management model

The workbook now distinguishes **blocker detection** from **blocker management**.

### Detection sources
- **Document_Readiness**
- **Site_Capability**
- **Protocol_Specific**
- **Scoring_Engine**

### Management fields in `Blocker_Mitigation`
- blocker ID
- level
- related object
- site ID
- blocker type
- severity
- blocker description
- evidence reference
- mitigation action
- mitigation owner
- due date
- status
- reassessment date
- decision impact
- handoff impact
- close criteria

---

## 8. Governance decision model

`Governance_Decision` records:
- stage
- object ID
- decision input
- approval status
- approved by
- approval date
- decision output
- rationale
- next step
- handoff target
- decision audit reference

This closes the prior gap where the workbook produced a recommendation but not a formal approval record.

---

## 9. Handoff model

`Handoff_Tracker` explicitly records downstream handoff for each site:
- recommendation
- approval status
- handoff target system
- handoff package
- handoff owner
- handoff status
- handoff date
- CTMS update status
- eTMF package ref
- startup / SSU status
- last updated
- comments

This replaces the prior implicit handoff step.

---

## 10. Data model by requested structure

| Requested layer | Workbook implementation |
|---|---|
| **Feasibility Area** | Framework_Map, Program_Feasibility, Study_Master, site sheets |
| **Process Check** | Framework_Map, Program_Feasibility, Site_Capability, Protocol_Specific |
| **Required Evidence** | Framework_Map, Document_Readiness, Evidence_Register |
| **Data Source / Tool** | Framework_Map, Integration_Map, Evidence_Register |
| **Scoring Rule** | Lists_Config, Program_Feasibility, Site_Capability, Protocol_Specific, Scoring_Engine |
| **Blocker / Mitigation** | Site_Capability, Protocol_Specific, Scoring_Engine, Blocker_Mitigation |
| **Decision Output** | Program_Feasibility, Scoring_Engine, Governance_Decision |
| **Handoff Target** | Framework_Map, Governance_Decision, Handoff_Tracker |

---

## 11. Current seeded workbook status

The workbook is pre-seeded with the same example study and sites from the original POC.

### Current high-level status
- **Program feasibility gate:** Yes
- **Program weighted score:** 3.61
- **Protocol-specific gate:** Yes
- **Final selection gate:** No
- **Overall governance readiness:** Not ready

### Current open blockers
1. Imaging charter / requirements missing
2. Recruitment strategy missing
3. S003 ultra-cold storage gap
4. S004 pharmacy support gap
5. S006 pharmacy support gap

### Current site recommendations
Because the final-selection document gate is still **No**, all current site outputs remain:
- **Deferred - docs incomplete**

---

## 12. Suggested operating sequence

1. open `Feasibility_Intake`
2. confirm scope and owner
3. review `Framework_Map`
4. update `Study_Master`
5. complete `Program_Feasibility`
6. update `Document_Readiness`
7. refresh site-level sheets
8. log evidence in `Evidence_Register`
9. review blockers in `Blocker_Mitigation`
10. review `Scoring_Engine`
11. record approvals in `Governance_Decision`
12. push approved sites through `Handoff_Tracker`

---

## 13. Productization next steps
Recommended next automation sequence:
1. automate document readiness metadata feed
2. automate evidence record generation from source systems
3. automate blocker creation from gate failures and hard blockers
4. move program and site scoring rules into a service layer
5. persist governance decisions outside Excel
6. integrate handoff statuses with CTMS / startup / eTMF
7. track predicted vs actual enrollment and startup outcomes

---

## 14. Public source basis used in workbook
The workbook source sheet includes public references that support:
- site-feasibility stages and standardization
- investigator/site intelligence
- dynamic feasibility scoring
- GCP / quality-by-design / CTQ expectations
- diversity and access planning
- site startup and qualification workflow
