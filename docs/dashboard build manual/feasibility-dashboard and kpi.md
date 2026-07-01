Below is a **dashboard and KPI catalogue** you can use as product input for your clinical trial feasibility solution.

I would design this around **3 dashboard layers**:

1. **Executive Feasibility Cockpit** — portfolio/program/study/site decision summary
2. **Assessment Workbench** — detailed program, protocol, and site feasibility analysis
3. **Evidence & Governance Cockpit** — questionnaires, documents, blockers, approvals, handoff readiness

This fits current clinical-trial quality expectations because ICH E6(R3) emphasizes critical-to-quality factors and proportionate risk management, while feasibility decisions increasingly need evidence, diversity planning, site qualification, and structured public/private data inputs. ([ICH Database][1]) FDA’s current Diversity Action Plan page is still marked as **draft / non-binding**, so diversity dashboards should be treated as **planning and readiness support**, not automated regulatory determination. ([U.S. Food and Drug Administration][2])

---

# 1. Global dashboard elements

## A. Executive feasibility cockpit

| Dashboard element             | Purpose                                                                     |
| ----------------------------- | --------------------------------------------------------------------------- |
| Overall feasibility score     | Single RAG score for program / study / site                                 |
| Confidence score              | Shows how much of the score is backed by current evidence                   |
| Critical blockers             | Top unresolved blockers by severity                                         |
| Country/site ranking table    | Ranked shortlist with score, confidence, blockers, and projected enrollment |
| Enrollment forecast vs target | Shows whether target recruitment is feasible                                |
| Startup readiness view        | Tracks CTA, EC/IRB, budget, training, vendor readiness                      |
| Diversity/access fit          | Compares planned population vs epidemiology and access coverage             |
| Cost/timeline fit             | Shows whether study fits budget and portfolio milestones                    |
| Evidence completeness         | Shows missing documents, stale data, unverified assumptions                 |
| Decision status               | Draft, under review, approved, conditionally approved, rejected             |

## B. Common KPI formulas

| KPI                          | Suggested formula                                                               |
| ---------------------------- | ------------------------------------------------------------------------------- |
| Feasibility score            | Weighted score across program, protocol, site, operations, finance, quality     |
| Confidence score             | `% of KPIs backed by verified evidence × source reliability × freshness factor` |
| Enrollment feasibility ratio | `Forecast monthly enrollment / Required monthly enrollment`                     |
| Startup readiness %          | `Completed startup prerequisites / Total required prerequisites`                |
| Evidence completeness %      | `Evidence fields completed / Required evidence fields`                          |
| Blocker severity index       | `Σ blocker severity × probability × business impact`                            |
| Diversity fit index          | `Planned enrollment distribution / disease epidemiology distribution`           |
| Protocol burden index        | Weighted score of visits, procedures, duration, travel, devices, ePRO, imaging  |
| Site capacity fit            | `Available capacity / Required study workload`                                  |
| Data freshness score         | Age of source data vs allowed refresh threshold                                 |

---

# 2. Program Feasibility dashboard catalogue

## 2.1 Disease / indication landscape

| Visualisations                                                                               | KPI metrics                                                                                                | Dashboard elements                                                                             |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Disease burden map, incidence/prevalence trend, indication maturity curve, unmet-need matrix | Prevalence, incidence, diagnosis rate, treatable population, standard-of-care complexity, unmet need score | Indication summary card, disease burden heatmap, epidemiology trend, treatment landscape panel |
| Patient journey Sankey                                                                       | Diagnosis → referral → treatment → trial opportunity drop-offs                                             | Patient pathway loss points                                                                    |
| Indication risk radar                                                                        | Scientific, operational, regulatory, recruitment, competition risk                                         | Program feasibility radar                                                                      |

**Decision use:** Is this indication operationally feasible and strategically worth pursuing?

---

## 2.2 Country / region feasibility

| Visualisations                                                                             | KPI metrics                                                                                                                                   | Dashboard elements                                      |
| ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Country heatmap, ranked country table, regulatory timeline Gantt, country readiness matrix | Country feasibility score, expected startup time, site density, patient density, regulatory complexity, EC/IRB timeline, contracting timeline | Country selector, country comparison table, RAG heatmap |
| Bubble map                                                                                 | Patient volume vs site availability vs competition                                                                                            | Country prioritization view                             |
| Timeline variance chart                                                                    | Planned vs expected activation by country                                                                                                     | Startup risk panel                                      |

**Decision use:** Which countries should be included, excluded, or kept as backup?

---

## 2.3 Patient epidemiology and geography

| Visualisations                                                                                | KPI metrics                                                                                                    | Dashboard elements                                             |
| --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Patient density map, catchment-area map, demographic distribution charts, epidemiology funnel | Eligible population, diagnosed population, treated population, reachable population, trial-eligible population | Patient pool estimator, geography filter, population waterfall |
| Access coverage map                                                                           | Travel distance, site proximity, underserved areas                                                             | Access gap panel                                               |
| Population overlap matrix                                                                     | Epidemiology vs planned site locations                                                                         | Geographic fit score                                           |

**Decision use:** Are planned regions close enough to the right patient population?

---

## 2.4 Competitive trial landscape

ClinicalTrials.gov is a useful public source for competitive landscape, trial status, design, eligibility, locations, interventions, sponsors, and outcome information. ([ClinicalTrials.gov][3])

| Visualisations                                                                                   | KPI metrics                                                                                                               | Dashboard elements                                     |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Competitor trial map, sponsor landscape, trial phase distribution, active recruiting trial count | Number of competing trials, recruiting trials by country/site, same-indication trial density, competing enrollment burden | Competitive pressure score, trial list, sponsor filter |
| Timeline chart                                                                                   | Competitor start/end dates, estimated completion, phase progression                                                       | Competitive window panel                               |
| Site overlap matrix                                                                              | Candidate sites already running competing trials                                                                          | Site conflict detector                                 |

**Decision use:** Will recruitment be blocked or slowed by competing studies?

---

## 2.5 Portfolio timeline and budget fit

| Visualisations                                                                       | KPI metrics                                                                                       | Dashboard elements                                    |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Portfolio Gantt, budget waterfall, milestone dependency map, capacity conflict chart | Forecast FPI/LPI, database lock risk, budget variance, resource conflict, portfolio priority rank | Timeline fit card, budget fit card, scenario selector |
| Scenario waterfall                                                                   | Baseline vs accelerated vs constrained setup                                                      | Scenario comparison                                   |
| Resource heatmap                                                                     | Country/site/vendor team load                                                                     | Capacity collision warning                            |

**Decision use:** Does the study fit the company’s development plan and financial envelope?

---

## 2.6 Vendor / CRO / operating model feasibility

| Visualisations                                                                         | KPI metrics                                                                                      | Dashboard elements                                     |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| Operating model map, vendor responsibility matrix, CRO capability heatmap, handoff map | CRO capability fit, vendor coverage, SLA risk, country support coverage, prior performance score | Vendor scorecard, RACI panel, operating model selector |
| Dependency graph                                                                       | Sponsor ↔ CRO ↔ labs ↔ imaging ↔ IRT ↔ EDC ↔ CTMS                                                | Integration dependency view                            |
| SLA trend chart                                                                        | Past startup, monitoring, query, data-cleaning performance                                       | Vendor performance panel                               |

**Decision use:** Can the delivery model execute the study without excessive handoff risk?

---

## 2.7 Diversity and access feasibility

TransCelerate maintains multiple clinical-trial diversity, site engagement, patient engagement, and access resources, so this should be a first-class feasibility area, not an afterthought. ([TransCelerate][4])

| Visualisations                                                                            | KPI metrics                                                                                                                              | Dashboard elements                                           |
| ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Diversity target vs epidemiology bar chart, access coverage map, underserved-area heatmap | Diversity fit index, planned vs expected demographic distribution, site coverage in target communities, language/accessibility readiness | Diversity readiness card, access gap map, mitigation tracker |
| Enrollment projection by demographic group                                                | Forecast vs target enrollment by age, sex, race/ethnicity where applicable, geography, socioeconomic proxy                               | Diversity action planning panel                              |
| Mitigation matrix                                                                         | Transport, language, flexible visits, community sites, reimbursement                                                                     | Diversity mitigation status                                  |

**Decision use:** Can the study enroll a population aligned with disease epidemiology and access expectations?

---

# 3. Study / Protocol Feasibility dashboard catalogue

## 3.1 Protocol design, rationale and endpoints

| Visualisations                                                                  | KPI metrics                                                                                                                 | Dashboard elements                             |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Endpoint hierarchy tree, protocol complexity scorecard, design comparison table | Endpoint feasibility, endpoint data availability, procedure complexity, endpoint collection burden, protocol amendment risk | Protocol design score, endpoint readiness card |
| Protocol complexity radar                                                       | Scientific, operational, data, safety, patient burden, vendor complexity                                                    | Protocol risk radar                            |
| Amendment risk benchmark                                                        | Similar study amendment frequency, design complexity                                                                        | Protocol fragility indicator                   |

**Decision use:** Is the design operationally executable without excessive complexity?

---

## 3.2 Eligibility criteria and recruitable population

| Visualisations                                                                                | KPI metrics                                                                                                                           | Dashboard elements                |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| Eligibility waterfall, inclusion/exclusion criteria impact chart, criteria sensitivity slider | Screenable population, eligible population, screen failure rate, exclusion impact, biomarker availability, washout restriction impact | Recruitable population estimator  |
| Criteria burden heatmap                                                                       | Each criterion scored for restrictiveness and data availability                                                                       | Eligibility restrictiveness panel |
| “What-if” scenario sliders                                                                    | Relax age, lab values, prior therapy, comorbidities, biomarker rules                                                                  | Scenario simulator                |

**Decision use:** Are the inclusion/exclusion criteria too restrictive for the planned recruitment target?

---

## 3.3 Patient pathway, referral and screening logic

| Visualisations                                                   | KPI metrics                                                                                                            | Dashboard elements                         |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Patient journey Sankey, referral network graph, screening funnel | Referral conversion rate, screening-to-randomization rate, screen failure rate, diagnostic lead time, referral leakage | Screening logic panel, referral source map |
| Bottleneck heatmap                                               | Diagnosis, biomarker test, imaging, specialist referral, consent                                                       | Pathway bottleneck indicator               |
| Country/site pathway comparison                                  | Variation in standard care and referral behavior                                                                       | Pathway feasibility score                  |

**Decision use:** Can patients realistically move from diagnosis/referral to consent and treatment within protocol windows?

---

## 3.4 Visit schedule, procedures and participant burden

| Visualisations                                                               | KPI metrics                                                                                                                        | Dashboard elements                              |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Visit calendar, burden heatmap, procedure intensity chart, travel burden map | Number of visits, visit frequency, procedure count, invasive procedures, travel distance, remote-visit feasibility, retention risk | Participant burden score, visit schedule viewer |
| Patient burden radar                                                         | Time, travel, invasiveness, digital burden, caregiver burden                                                                       | Burden risk panel                               |
| Visit clustering chart                                                       | Dense periods of study activity                                                                                                    | Visit optimization hint                         |

**Decision use:** Is the protocol acceptable for patients and realistic for retention?

---

## 3.5 Safety, monitoring and CTQ risks

ICH E6(R3) supports identifying critical-to-quality factors and applying proportionate risk controls; this should become a dashboard-native risk model. ([ICH Database][1])

| Visualisations                                                          | KPI metrics                                                                                                            | Dashboard elements                  |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| CTQ risk matrix, safety event readiness map, monitoring intensity model | CTQ risk score, safety monitoring complexity, SAE workflow readiness, RBQM readiness, critical data/process risk count | CTQ dashboard, risk control tracker |
| Risk heatmap                                                            | Probability × impact × detectability                                                                                   | Protocol risk register              |
| Monitoring model comparator                                             | On-site, remote, central monitoring mix                                                                                | Monitoring feasibility selector     |

**Decision use:** Are safety and quality risks understood, controlled, and monitorable?

---

## 3.6 Operational model: labs, imaging, pharmacy, DCT

| Visualisations                                                                        | KPI metrics                                                                                                                               | Dashboard elements          |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| Operational dependency map, lab/imaging/pharmacy readiness matrix, DCT capability map | Central lab readiness, local lab capability, imaging vendor coverage, pharmacy preparation complexity, IMP storage fit, DCT compatibility | Operational readiness score |
| Sample flow diagram                                                                   | Collection → shipment → analysis → result return                                                                                          | Lab logistics tracker       |
| Vendor-country coverage matrix                                                        | Vendor available by geography and service type                                                                                            | Vendor coverage panel       |

**Decision use:** Can all operational services support the study design in selected countries/sites?

---

## 3.7 Data / digital system feasibility

| Visualisations                                                        | KPI metrics                                                                                                                                | Dashboard elements        |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- |
| System landscape map, data-flow diagram, integration readiness matrix | EDC readiness, CTMS setup complexity, IRT readiness, eCOA/ePRO readiness, eConsent fit, source-data capture feasibility, integration count | Digital feasibility score |
| Data source matrix                                                    | Field, source system, owner, refresh frequency, GxP relevance                                                                              | Data dependency register  |
| Interface risk chart                                                  | Manual vs automated vs file upload vs API                                                                                                  | Integration risk panel    |

**Decision use:** Can the study be supported by existing clinical systems without excessive manual workaround?

---

## 3.8 Document package readiness

| Visualisations                                                                 | KPI metrics                                                                                                                                         | Dashboard elements       |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| Document completeness checklist, document dependency graph, readiness timeline | Protocol readiness, lab manual readiness, pharmacy manual readiness, imaging manual readiness, ICF readiness, CRF readiness, budget draft readiness | Document readiness score |
| Missing-document matrix                                                        | Required vs available vs approved vs stale                                                                                                          | Document gate panel      |
| Version/status timeline                                                        | Draft, review, approved, released                                                                                                                   | Document control view    |

**Decision use:** Is the study package mature enough to start protocol-specific feasibility?

---

# 4. Site Feasibility dashboard catalogue

## 4.1 PI qualification and delegated team expertise

| Visualisations                                                  | KPI metrics                                                                                                                         | Dashboard elements     |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| PI profile card, team qualification matrix, experience timeline | PI experience in indication, trial phase experience, GCP training status, staff qualification completeness, delegated role coverage | PI/site team scorecard |
| Capability radar                                                | PI, sub-I, coordinator, pharmacist, lab, imaging, data manager                                                                      | Site capability radar  |
| Training gap chart                                              | Required vs completed training                                                                                                      | Site training panel    |

**Decision use:** Does the PI and delegated team have the right expertise?

---

## 4.2 Local patient pool and recruitment evidence

| Visualisations                                                                       | KPI metrics                                                                                                                  | Dashboard elements         |
| ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| Local patient funnel, historical recruitment trend, evidence-backed patient estimate | Monthly available patients, historical enrollment rate, screen failure rate, recruitment confidence, source of patient count | Patient pool card          |
| Evidence confidence badge                                                            | EMR query, registry, investigator estimate, referral network, historical trial data                                          | Evidence quality indicator |
| Forecast vs target chart                                                             | Site monthly recruitment vs required recruitment                                                                             | Site recruitment forecast  |

**Decision use:** Is the site’s claimed patient pool credible?

---

## 4.3 Referral network and competing trial load

| Visualisations                                                       | KPI metrics                                                                                                                        | Dashboard elements      |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| Referral network graph, competing trial load table, site overlap map | Number of referral sources, referral conversion rate, active competing trials, competing enrollment load, referral dependency risk | Referral strength score |
| Network centrality chart                                             | Strength of local referral ecosystem                                                                                               | Referral network panel  |
| Competing trial timeline                                             | Conflicts during recruitment window                                                                                                | Trial load warning      |

**Decision use:** Can the site access patients beyond its own database?

---

## 4.4 Facilities, staff, equipment and service capacity

| Visualisations                                                              | KPI metrics                                                                                                                                       | Dashboard elements           |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| Capacity heatmap, equipment readiness matrix, service availability calendar | Staff FTE availability, visit slot capacity, pharmacy capacity, lab processing capacity, imaging capacity, equipment availability, cold-chain fit | Site capacity score          |
| Utilization chart                                                           | Required workload vs available capacity                                                                                                           | Capacity conflict detector   |
| Facility readiness checklist                                                | Storage, IMP handling, sample handling, imaging, emergency support                                                                                | Facility qualification panel |

**Decision use:** Can the site physically and operationally run the study?

---

## 4.5 Site startup readiness: IRB/EC, CTA, budget, training

| Visualisations                                                                 | KPI metrics                                                                                                               | Dashboard elements              |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| Startup milestone Gantt, activation readiness checklist, startup blocker board | EC/IRB submission readiness, CTA cycle time, budget negotiation time, contract status, training completion, SIV readiness | Site activation readiness score |
| Kanban board                                                                   | Not started, in progress, blocked, approved                                                                               | Startup workflow board          |
| Milestone variance chart                                                       | Planned vs actual startup dates                                                                                           | Activation risk panel           |

**Decision use:** How quickly can the site become activated?

---

## 4.6 Historical quality and inspection/audit performance

| Visualisations                                                       | KPI metrics                                                                                                                                     | Dashboard elements           |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| Quality trend chart, audit findings heatmap, deviation history table | Major/critical findings, protocol deviation rate, query rate, data-entry timeliness, monitoring findings, inspection history, CAPA closure time | Site quality score           |
| Risk trend line                                                      | Quality performance over prior studies                                                                                                          | Historical performance panel |
| Issue severity matrix                                                | Type, frequency, severity, recurrence                                                                                                           | Quality risk register        |

**Decision use:** Is the site reliable from a GCP/quality perspective?

---

## 4.7 Financial and contracting feasibility

| Visualisations                                                             | KPI metrics                                                                                                             | Dashboard elements          |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| Budget variance chart, contract cycle-time trend, payment model comparison | Budget acceptability, fair market value variance, contract negotiation days, payment complexity, pass-through cost risk | Financial feasibility score |
| Cost-per-patient comparison                                                | Site vs country vs benchmark                                                                                            | Cost benchmark panel        |
| Contract blocker board                                                     | Legal, budget, payment, tax, insurance                                                                                  | Contract risk tracker       |

**Decision use:** Is the site financially viable and contractable within the timeline?

---

## 4.8 Qualification call / visit validation

| Visualisations                                                           | KPI metrics                                                                                                 | Dashboard elements                 |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Qualification checklist, call outcome summary, evidence validation panel | Qualification completion %, open clarification count, validated answers %, discrepancies found, PSV outcome | Qualification decision card        |
| Answer discrepancy matrix                                                | Questionnaire response vs call/visit evidence                                                               | Validation panel                   |
| Action tracker                                                           | Follow-up items, owner, due date, status                                                                    | Site qualification follow-up board |

**Decision use:** Are questionnaire claims validated before site selection?

---

# 5. Cross-cutting feasibility controls dashboard catalogue

## 5.1 Feasibility intake / request

| Visualisations                                    | KPI metrics                                                                           | Dashboard elements                            |
| ------------------------------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------- |
| Intake funnel, request queue, request aging chart | New requests, request completeness, intake TAT, missing intake fields, priority score | Feasibility request form, intake triage board |
| Request classification matrix                     | Program, study, site, amendment, rescue feasibility                                   | Request type filter                           |
| SLA tracker                                       | Submitted → assigned → in review → decision                                           | Intake SLA panel                              |

---

## 5.2 Source data collection and evidence capture

| Visualisations                                                                    | KPI metrics                                                                                             | Dashboard elements                       |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Evidence completeness heatmap, source reliability matrix, data freshness timeline | Evidence completeness %, verified data %, stale data count, source reliability score, manual-entry rate | Evidence drawer, source confidence badge |
| Provenance table                                                                  | Data point, source, owner, date, confidence, attachment                                                 | Evidence register                        |
| Missing evidence list                                                             | Required data not yet backed by source                                                                  | Evidence gap panel                       |

---

## 5.3 Feasibility questionnaire / survey workflow

| Visualisations                                                            | KPI metrics                                                                                             | Dashboard elements        |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------- |
| Survey completion dashboard, site response matrix, question-level heatmap | Response rate, completion rate, overdue responses, unanswered critical questions, average response time | Questionnaire tracker     |
| Answer quality score                                                      | Completeness, consistency, evidence support                                                             | Survey quality panel      |
| Discrepancy view                                                          | Conflicting answers across questionnaire, call, documents, historical data                              | Response validation panel |

---

## 5.4 Scoring, blocker logic and confidence rating

| Visualisations                                                            | KPI metrics                                                                                                 | Dashboard elements         |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------- |
| Scoring waterfall, blocker severity matrix, confidence distribution chart | Overall score, domain score, confidence score, blocker count, hard-stop blockers, mitigation-adjusted score | Scoring engine view        |
| Rule explanation panel                                                    | Why score changed, which rule triggered blocker                                                             | Explainability drawer      |
| Weight configuration table                                                | Domain weights by study type/phase/TA                                                                       | Configurable scoring model |

**Recommended blocker types:**

| Blocker type             | Example                                             |
| ------------------------ | --------------------------------------------------- |
| Hard blocker             | No required imaging capability                      |
| Conditional blocker      | CTA timeline too long unless backup site added      |
| Evidence blocker         | Site claims patient pool but no supporting evidence |
| Quality blocker          | Prior major unresolved finding                      |
| Financial blocker        | Budget exceeds benchmark threshold                  |
| Diversity/access blocker | No access to target population segment              |

---

## 5.5 Feasibility review / approval decision

| Visualisations                                                      | KPI metrics                                                                                              | Dashboard elements        |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------- |
| Approval workflow timeline, decision board, reviewer comments panel | Approval cycle time, number of review rounds, unresolved comments, conditional approvals, rejected sites | Review cockpit            |
| Decision audit trail                                                | Who approved, when, with what evidence                                                                   | Governance log            |
| Decision comparison view                                            | Recommended vs final decision                                                                            | Decision override tracker |

---

## 5.6 Selected / not-selected / mitigation output

| Visualisations                                                        | KPI metrics                                                                         | Dashboard elements         |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | -------------------------- |
| Site/country selection map, selected vs backup list, mitigation board | Selected sites, backup sites, rejected sites, mitigation count, residual risk score | Selection output dashboard |
| Mitigation tracker                                                    | Risk, action, owner, due date, status                                               | Mitigation plan board      |
| Output package generator                                              | Feasibility recommendation summary, evidence pack, decision rationale               | Decision pack export       |

---

## 5.7 Handoff to study startup, site activation, CTMS and TMF/eTMF

| Visualisations                                                          | KPI metrics                                                                                                     | Dashboard elements     |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------- |
| Handoff readiness checklist, integration status board, TMF artifact map | Handoff completeness %, CTMS sync status, startup package completeness, TMF filing readiness, open handoff gaps | Handoff cockpit        |
| System handoff map                                                      | Feasibility → CTMS → startup → activation → TMF/eTMF                                                            | Integration panel      |
| Artifact status view                                                    | Final recommendation, questionnaire, qualification notes, evidence, approvals                                   | eTMF readiness tracker |

---

# 6. Suggested dashboard page structure for your product

## Page 1 — Feasibility Command Center

Core widgets:

| Widget                    | Shows                                 |
| ------------------------- | ------------------------------------- |
| Program feasibility score | Overall program-level viability       |
| Study feasibility score   | Protocol and operational feasibility  |
| Site readiness score      | Site-level shortlist quality          |
| Critical blockers         | Top risks needing decision            |
| Enrollment forecast       | Planned vs expected recruitment       |
| Timeline fit              | FPI, LPI, startup readiness           |
| Evidence confidence       | How much is backed by source evidence |
| Approval status           | Current governance stage              |

---

## Page 2 — Program Feasibility Workspace

Widgets:

| Widget                       | Shows                           |
| ---------------------------- | ------------------------------- |
| Country heatmap              | Best countries for study        |
| Epidemiology map             | Patient density and access      |
| Competitive trial pressure   | Recruitment competition         |
| Diversity/access dashboard   | Representation and access risks |
| Portfolio fit panel          | Timeline and budget feasibility |
| Vendor operating model panel | CRO/vendor coverage and risk    |

---

## Page 3 — Protocol Feasibility Workspace

Widgets:

| Widget                     | Shows                                    |
| -------------------------- | ---------------------------------------- |
| Protocol burden index      | Visit/procedure complexity               |
| Eligibility waterfall      | Patient loss through criteria            |
| Screening funnel           | Screened → eligible → randomized         |
| CTQ risk matrix            | Quality and safety risk                  |
| Operational dependency map | Labs, imaging, pharmacy, DCT             |
| Digital feasibility view   | EDC, CTMS, IRT, eCOA, eConsent readiness |
| Document readiness gate    | Protocol package completeness            |

---

## Page 4 — Site Feasibility Workspace

Widgets:

| Widget                   | Shows                                             |
| ------------------------ | ------------------------------------------------- |
| Site ranking table       | Score, confidence, blockers, projected enrollment |
| Site profile card        | PI, team, facility, quality, financials           |
| Patient pool evidence    | Historical and evidence-backed recruitment        |
| Startup readiness        | EC/IRB, CTA, budget, training                     |
| Quality history          | Audits, deviations, findings                      |
| Qualification validation | Questionnaire vs call/visit evidence              |

---

## Page 5 — Evidence, Scoring and Governance

Widgets:

| Widget                 | Shows                            |
| ---------------------- | -------------------------------- |
| Evidence register      | Source, owner, date, confidence  |
| Scoring explainability | Why the score is high/low        |
| Blocker rules          | Hard stops and conditional risks |
| Review workflow        | Reviewer status and comments     |
| Decision audit trail   | Who approved what and why        |
| Handoff readiness      | CTMS/startup/TMF package status  |

---

# 7. MVP priority: what to build first

For v0.2, I would prioritize these first:

| Priority | Dashboard component                         | Why                                                  |
| -------- | ------------------------------------------- | ---------------------------------------------------- |
| 1        | Global feasibility score + confidence score | Gives decision structure immediately                 |
| 2        | Site ranking table                          | Most visible and useful feasibility output           |
| 3        | Blocker logic panel                         | Turns dashboard from reporting into decision support |
| 4        | Evidence completeness tracker               | Makes it compliance-credible                         |
| 5        | Enrollment forecast vs target               | Core feasibility decision                            |
| 6        | Startup readiness tracker                   | Connects feasibility to activation                   |
| 7        | Country/site heatmap                        | Strong visual demo value                             |
| 8        | Handoff readiness to CTMS/TMF               | Shows enterprise workflow maturity                   |

Best MVP dashboard flow:

```text
Feasibility Request
→ Program/Country Initial Assessment
→ Protocol Feasibility Check
→ Site Feasibility Questionnaire
→ Score + Blockers + Confidence
→ Review / Approval
→ Selected Sites + Mitigation Plan
→ Handoff to Startup / CTMS / TMF
```

This gives you a strong product story: **not just “which sites look good,” but “which decision is justified, evidence-backed, and ready for startup handoff.”**

[1]: https://database.ich.org/sites/default/files/ICH_E6%28R3%29_Step4_FinalGuideline_2025_0106.pdf?utm_source=chatgpt.com "GUIDELINE FOR GOOD CLINICAL PRACTICE E6(R3)"
[2]: https://www.fda.gov/regulatory-information/search-fda-guidance-documents/diversity-action-plans-improve-enrollment-participants-underrepresented-populations-clinical-studies "Diversity Action Plans to Improve Enrollment of Participants from Underrepresented Populations in Clinical Studies | FDA"
[3]: https://clinicaltrials.gov/policy/protocol-definitions?utm_source=chatgpt.com "Protocol Registration Data Element Definitions for ..."
[4]: https://www.transceleratebiopharmainc.com/all-solutions/ "All Solutions - TransCelerate"
