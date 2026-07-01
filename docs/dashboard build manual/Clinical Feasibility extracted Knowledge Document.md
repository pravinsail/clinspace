# Clinical Feasibility Solution — Extracted Knowledge Document

**Source:** 28 reference images from prior consulting work
**Use:** Abstracted reusable knowledge for a sponsor-grade clinical trial feasibility solution
**Important:** Do not reuse company logos, original layouts, named people, internal acronyms, or exact proprietary wording. Reuse the **process logic, data model, decision flow, and dashboard concepts**.

---

# 1. Core Product Insight

The images show three connected capabilities:

```text
1. Early Operational Feasibility
   Checks whether the protocol design is operationally feasible before final protocol lock.

2. Feasibility Analytics & Decision Tracking
   Captures data-driven recommendations and study-team decisions with rationale.

3. Execution Feedback Loop
   Tracks forecast vs actual recruitment, site activation, quality, budget, and timeline after study start.
```

The most valuable product principle:

```text
Clinical feasibility should not be a one-time country/site selection exercise.
It should be a closed-loop decision system connecting:
early assumptions → feasibility evidence → study-team decisions → protocol changes → operational outcomes → future learning.
```

---

# 2. Recommended ClinSpace Capability Model

```text
Clinical Trial Feasibility
├── Study Intake
│   ├── Trial details
│   ├── Protocol/design assumptions
│   ├── Target population
│   ├── Key inclusion/exclusion criteria
│   ├── Target enrolment
│   ├── Target countries/sites
│   └── CRO/vendor model
│
├── Early Operational Feasibility
│   ├── Site insights
│   ├── HCP/investigator interviews
│   ├── Site coordinator interviews
│   ├── Patient insights
│   ├── Patient advisory board
│   ├── Patient advocacy group input
│   ├── Country insights
│   └── Feasibility kickoff
│
├── Feasibility Analytics
│   ├── Eligibility modelling
│   ├── Competitive landscape assessment
│   ├── Country identification
│   ├── Early enrolment modelling
│   ├── Site selection analytics
│   └── Protocol complexity assessment
│
├── Recommendation & Decision Tracking
│   ├── Recommendation log
│   ├── Study-team decision
│   ├── Decision rationale
│   ├── Alternative value/source
│   ├── Follow-up action
│   ├── Status tracking
│   └── Protocol impact
│
├── Feasibility Package
│   ├── Country recommendation
│   ├── Site recommendation
│   ├── Enrolment forecast
│   ├── Patient burden assessment
│   ├── Protocol complexity summary
│   ├── Design risks
│   └── Go/no-go recommendation
│
└── Execution Learning Loop
    ├── Recruitment actuals
    ├── Site activation actuals
    ├── Forecast vs actual deviation
    ├── Timeline deviation
    ├── Budget deviation
    ├── Quality indicators
    ├── Root-cause log
    └── Future feasibility learning
```

---

# 3. End-to-End Feasibility Lifecycle

```text
1. Study proposal intake
2. Early feasibility kickoff
3. Feasibility strategy definition
4. Site/country/patient/data insight planning
5. HCP and site coordinator engagement
6. Patient advisory or advocacy input
7. Country landscape questionnaire
8. Data analytics request scoping
9. Eligibility and enrolment modelling
10. Competitive landscape and country ranking
11. Protocol complexity assessment
12. Insight review meeting
13. Recommendation generation
14. Study-team decision and rationale
15. Protocol/ICF/design update
16. Final feasibility package
17. Startup/delivery handoff
18. Execution tracking
19. Forecast vs actual review
20. Lessons learned for future studies
```

---

# 4. Early Operational Feasibility Process

## 4.1 Main process gates

Extracted process stages:

```text
Kickoff meeting
→ Draft study proposal endorsement
→ Tools updated based on endorsed proposal
→ Site/patient/country/data insight collection
→ Insights review meeting
→ Core protocol endorsement
→ Final study protocol
```

## 4.2 Workstreams

| Workstream       | Purpose                                                                                                   |
| ---------------- | --------------------------------------------------------------------------------------------------------- |
| Site insights    | Validate operational feasibility of study design with investigators and coordinators                      |
| Patient insights | Assess patient burden, protocol friendliness, ICF clarity, and target population assumptions              |
| Country insights | Assess country-level protocol acceptability, site availability, and country fit                           |
| Data/analytics   | Quantify eligibility, enrolment, competitive landscape, protocol complexity, and country/site assumptions |

---

# 5. Site Insights

## 5.1 HCP / investigator interviews

| Element              | Extracted knowledge                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------------------------- |
| Purpose              | Obtain early feedback from investigators/HCPs with hands-on study experience                            |
| Typical participants | Around 5–10 HCPs/investigators                                                                          |
| Topics               | Study objectives, inclusion/exclusion criteria, assessments, procedures, patient participation interest |
| Why                  | Test scientific/protocol feasibility and expected investigator/site interest                            |
| Output               | Design recommendations, feasibility risks, protocol-change suggestions                                  |
| Timing               | After draft proposal endorsement and before core protocol submission                                    |
| Important rule       | Keep HCP interviews separate from site coordinator interviews                                           |

Reusable product fields:

```text
hcp_interview_id
study_id
country
site_profile
respondent_type
topic_area
question
response_summary
recommendation
impact_area
severity
protocol_section_impacted
decision_required
```

---

## 5.2 Site coordinator interviews

| Element              | Extracted knowledge                                                                   |
| -------------------- | ------------------------------------------------------------------------------------- |
| Purpose              | Assess practical site execution burden                                                |
| Typical participants | Around 5–10 site coordinators                                                         |
| Topics               | Visit burden, procedures, assessment feasibility, site workload, patient practicality |
| Why                  | Coordinators may provide operational feedback that investigators may not raise        |
| Output               | Site burden findings, feasibility blockers, operational simplification ideas          |
| Timing               | Early enough to influence protocol and schedule of assessments                        |

Key questions to support:

```text
Are proposed assessments operationally feasible?
Are there too many assessments?
Are important assessments missing?
Are visit schedules practical?
Are I/E criteria too restrictive?
Could the design reduce patient participation?
What site workload issues may block execution?
```

Reusable product fields:

```text
site_coordinator_interview_id
study_id
country
site_type
operational_burden_area
finding
recommendation
patient_impact
site_impact
risk_level
follow_up_required
```

---

## 5.3 Site insight governance rules

Extracted reusable principles:

```text
1. Site insight activity is not the same as final site selection.
2. It should not be confused with vendor-led recruitment feasibility.
3. HCP and coordinator interviews should be separate.
4. HCPs focus on scientific/protocol design.
5. Coordinators focus on operational feasibility.
6. Final site selection happens later after protocol finalisation.
7. Site insights should feed protocol design, not only recruitment forecasts.
```

Product implication:

```text
Create separate modules for:
- Protocol design feasibility
- Country/site recruitment feasibility
- Final site selection
```

---

# 6. Patient Insights

## 6.1 Patient input strategy by phase

| Study phase   | Recommended approach                                                                        |
| ------------- | ------------------------------------------------------------------------------------------- |
| Phase 3       | Strongly consider patient advisory board                                                    |
| Phase 2       | Consider patient advisory board; if not feasible, use patient advocacy group advisory board |
| Phase 1 / FIH | Offline patient/advocacy review may be more suitable than full advisory board               |

Additional considerations:

```text
Geographic footprint
Regional patient input
Time constraints
Budget constraints
Previous patient insight learnings
Country-specific regulatory expectations
Combination of PAB + PAG + offline review
```

---

## 6.2 Patient Advisory Board

| Element | Extracted knowledge                                                                                              |
| ------- | ---------------------------------------------------------------------------------------------------------------- |
| Purpose | Obtain direct patient perspective on schedule of assessments, protocol burden, and target population assumptions |
| Inputs  | High-level I/E criteria, schedule of events, draft protocol design                                               |
| Why     | Improve patient friendliness and assess patient burden                                                           |
| Output  | Patient burden findings, protocol improvement recommendations                                                    |
| Timing  | Start setup before study proposal endorsement; insights needed before core protocol submission                   |

Questions to support:

```text
What is the impact of the protocol on patients?
Are visits/procedures acceptable?
Can the protocol be made more patient-friendly?
Are I/E criteria too strict?
Is the target population realistic?
```

---

## 6.3 Patient Advocacy Group Advisory Board

| Element  | Extracted knowledge                                               |
| -------- | ----------------------------------------------------------------- |
| Purpose  | Alternative to full PAB where time/cost constraints exist         |
| Inputs   | High-level I/E criteria, schedule of events                       |
| Output   | Advocacy group feedback on patient burden and design practicality |
| Use case | When full PAB is not feasible                                     |

---

## 6.4 Offline patient advocacy group review

| Element  | Extracted knowledge                                                       |
| -------- | ------------------------------------------------------------------------- |
| Purpose  | Offline review of draft core protocol and/or draft informed consent       |
| Inputs   | Draft core protocol, draft ICF                                            |
| Output   | Commented feedback, patient friendliness assessment, ICF clarity feedback |
| Use case | If PAB/PAGAB is not feasible or as a supplement                           |
| Timing   | Contact PAGs early; feedback before protocol finalisation                 |

Product fields:

```text
patient_insight_id
study_id
insight_method
source_type
patient_group
geography
protocol_section
icf_section
burden_area
feedback
recommendation
severity
accepted_status
decision_rationale
```

---

# 7. Country Insights

## 7.1 Country landscape questionnaire

| Element  | Extracted knowledge                                                                                                     |
| -------- | ----------------------------------------------------------------------------------------------------------------------- |
| Purpose  | Assess country-level protocol acceptability and identify potential countries/sites/KOLs                                 |
| Audience | Country study leads / country operations                                                                                |
| Topics   | Protocol acceptability, country feasibility, potential sites, potential KOLs                                            |
| Output   | Country feasibility input and country recommendation                                                                    |
| Timing   | Questionnaire developed from draft protocol/design elements; insights needed before core protocol governance submission |

Product fields:

```text
country_questionnaire_id
study_id
country
respondent_role
protocol_acceptability_score
patient_population_feedback
site_availability
kol_availability
startup_concerns
regulatory_concerns
recruitment_concerns
recommendation
```

---

## 7.2 Country identification

| Element | Extracted knowledge                                                                            |
| ------- | ---------------------------------------------------------------------------------------------- |
| Purpose | Rank potential countries                                                                       |
| Inputs  | Study requirements, prior experience, competitive landscape, market factors, internal insights |
| Output  | Country ranking and recommendation                                                             |
| Timing  | After country questionnaire where available; can be done earlier if needed                     |

Dashboard elements:

```text
Country rank
Patient pool estimate
Protocol acceptability score
Startup feasibility
Competitive trial pressure
Historical sponsor experience
Site availability
KOL availability
Market/access factor
Final recommendation
```

---

# 8. Data & Analytics

## 8.1 Analytics governance principle

Extracted key rule:

```text
Before requesting an analytic, the study team must define:
- What question the analytic will answer
- What decision it will influence
```

Product rule:

```text
No feasibility analytic should be requested without a linked decision question.
```

Reusable fields:

```text
analytics_request_id
study_id
analytic_type
business_question
decision_impacted
required_by_date
data_source
request_owner
analytics_owner
output_type
recommendation
decision_status
```

---

## 8.2 Eligibility modelling

| Element       | Extracted knowledge                                             |
| ------------- | --------------------------------------------------------------- |
| Purpose       | Assess impact of eligibility criteria on available patient pool |
| What it tests | Restrictive I/E criteria and impact of relaxing constraints     |
| Why           | Maximize patient access and optimize eligibility criteria       |
| Timing        | As eligibility criteria are being defined                       |
| Output        | Patient pool impact and sensitivity scenarios                   |

Product metrics:

```text
Eligibility restrictiveness score
Patient pool before restriction
Patient pool after each criterion
Most constraining criteria
Relaxation scenario impact
Screen failure risk estimate
Recommended eligibility changes
```

---

## 8.3 Competitive landscape assessment

| Element | Extracted knowledge                                                              |
| ------- | -------------------------------------------------------------------------------- |
| Purpose | Assess current and future competing trials                                       |
| Scope   | Countries, enrolment timeframes, design attributes                               |
| Why     | Inform country selection, enrolment duration, and patient population assumptions |
| Timing  | Usually after proposal endorsement, earlier if needed                            |

Dashboard elements:

```text
Competing trials by country
Competing trials by indication
Competing enrolment windows
Sponsor density
Phase distribution
Target population overlap
Competitive pressure score
```

---

## 8.4 Early enrolment modelling

| Element | Extracted knowledge                                                        |
| ------- | -------------------------------------------------------------------------- |
| Purpose | Independent assessment of potential enrolment timeline                     |
| Why     | Assess enrolment timeline vs target, country/site mix, and CRO assumptions |
| Output  | Forecasted enrolment duration and required site/country footprint          |

Dashboard elements:

```text
Target enrolment
Projected enrolment
Patients/site/month
Required number of sites
Required number of countries
Screening-to-enrolment assumption
Ramp-up curve
Best/base/worst scenario
CRO forecast vs sponsor forecast
Forecast confidence
```

---

## 8.5 Protocol complexity assessment

| Element | Extracted knowledge                                                                  |
| ------- | ------------------------------------------------------------------------------------ |
| Purpose | Assess protocol complexity using key measures                                        |
| Output  | Traffic-light style complexity result                                                |
| Why     | Compare protocol to benchmarks and reduce complexity before finalisation             |
| Timing  | Requires first draft protocol; assessment takes time before final protocol decisions |

Suggested complexity domains:

```text
Eligibility complexity
Visit burden
Procedure burden
Endpoint complexity
Data collection burden
Country/site execution burden
Patient burden
Operational complexity
```

---

# 9. Excel Tracker Knowledge

## 9.1 Trial Details tracker

This acts as the study intake/master data sheet.

Fields extracted:

```text
Entry position
Time code
Early feasibility identifier
Trial ID
Phase
Design scope
Trial outcome scope
Therapeutic area
Indication
Target population
Key inclusion/exclusion criteria
CRO
Patient enrolment target
```

ClinSpace table:

```text
study_feasibility_intake
```

Recommended fields:

```text
study_id
program_id
trial_id
phase
therapeutic_area
indication
target_population
design_scope
outcome_scope
key_eligibility_summary
cro_vendor
target_enrolment
target_countries
target_sites
feasibility_identifier
created_date
status
```

---

## 9.2 ODC / Analytics tracker

This captures quantitative analytics outputs and study-team decisions.

Fields extracted:

```text
Entry position
Time code
Early feasibility identifier
Trial ID
Assigned clinical operations owner
Assigned trial lead
Assigned clinical/design owner
Trial name
Analytic ID
Analytic program mapping
Analytic name
Version
Metric/variable
Value/result
Units
Source
Brief request notes
Analytics recommendation
Study-team decision
Decision owner
Decision rationale
Alternative value
Alternative units
Alternative source
Follow-up required
Status
Date of decision
Last updated notes
```

Example metrics visible:

```text
Enrolment rate
Enrolment duration
Number of sites
Number of countries
Site selection number
```

Decision values visible:

```text
Accepted
Rejected
Partially accepted
Completed
Active
```

ClinSpace table:

```text
feasibility_analytics_decision_log
```

---

## 9.3 Design Insights tracker

This captures qualitative recommendations from patient/site/HCP inputs.

Fields extracted:

```text
Entry position
Time code
Early feasibility identifier
Trial ID
Assigned clinical operations owner
Assigned trial lead
Assigned clinical/design owner
Insight name
Average insight value
Average insight value unit
Source
Brief recommendation
Study-team decision
Decision owner
Decision rationale
Follow-up required
Status
Date of decision
Last updated notes
```

Insight sources visible:

```text
Patient advisory board
Virtual advisory boards
HCP interviews
Site coordinator interviews
```

Recommendation themes visible:

```text
Additional biopsy need
Testing burden
Eligibility restrictions
Dose delay rules
Infection-related exclusions
Drug interaction exclusions
PK sampling burden
Contraception/prophylaxis requirements
DLT handling
Progression criteria
Skin toxicity biopsy
Photoreactive surgery exclusion
Glaucoma exclusion
Central photography requirement
ICF / e-consent acceptability
```

ClinSpace table:

```text
protocol_design_insight_tracker
```

---

# 10. Recommendation Decision Workflow

The reusable pattern from the trackers:

```text
Insight or analysis
→ Recommendation
→ Study-team decision
→ Decision owner
→ Rationale
→ Alternative value/source if applicable
→ Follow-up required
→ Status
→ Protocol/design impact
→ Last updated notes
```

This should become one of the core ClinSpace workflows.

Recommended statuses:

```text
Draft
Submitted
Under review
Accepted
Partially accepted
Rejected
Already addressed
Acknowledged
Explored
Follow-up required
In progress
Completed
Closed
```

Recommended decision fields:

```text
recommendation_id
study_id
source_type
source_reference
recommendation_text
impact_area
severity
decision_status
decision_owner
decision_date
decision_rationale
alternative_value
alternative_source
follow_up_required
follow_up_owner
protocol_change_required
protocol_change_completed
closure_notes
```

---

# 11. Operational Study Tracker Dashboard Knowledge

## 11.1 Portfolio view

Purpose:

```text
Portfolio-level study health overview across time, budget, quality, and operating model.
```

Visible fields:

```text
Program
Study
Study description
Operating model
Time status
Budget status
Quality status
```

Traffic-light logic extracted:

| Dimension | Green                             | Yellow               | Red                 |
| --------- | --------------------------------- | -------------------- | ------------------- |
| Timeline  | Next key milestone on/before plan | 1–30 days after plan | >30 days after plan |
| Budget    | Spend + forecast within tolerance | Moderate overrun     | Major overrun       |
| Quality   | Low risk score                    | Medium risk score    | High risk score     |

ClinSpace adaptation:

```text
Portfolio Feasibility Health View
```

KPIs:

```text
Studies by feasibility risk
Studies with high enrolment risk
Studies with country feasibility risk
Studies with protocol complexity risk
Studies with open decisions
Studies with overdue feasibility actions
Studies with forecast deviation after startup
```

---

## 11.2 Study summary view

Purpose:

```text
Single-study executive status summary.
```

Extracted sections:

```text
Highlights
Risks/issues
Mitigations/contingencies
Recruitment status
Key milestones
Deviation vs plan
```

ClinSpace adaptation:

```text
Feasibility Study Summary
```

Fields:

```text
Feasibility recommendation
Key assumptions
Countries shortlisted
Sites shortlisted
Expected enrolment rate
Main blockers
Mitigation plan
Confidence level
Decision owner
Open actions
```

---

## 11.3 Recruitment curve view

Extracted charts:

```text
Sites activated: actual vs projected vs baseline
Subjects screened: actual vs projected vs baseline
Subjects enrolled: actual vs projected vs baseline
Subjects enrolled by region
```

ClinSpace adaptation:

```text
Forecast vs Actual Recruitment Learning
```

KPIs:

```text
Projected enrolment vs target
Actual enrolment vs projection
Screened-to-enrolled conversion
Site activation progress
Patients/site/month
Regional contribution
Forecast deviation
Root cause
Updated forecast confidence
```

---

## 11.4 Key Quality Indicator view

Extracted KQIs:

```text
SDV backlog
Data entry timelines
Query resolution
SAE entry timelines
Urgent query timelines
eTMF composite
Casebook sign-off
Database cleanliness
Overall quality score
```

ClinSpace use:

```text
Historical site/country reliability signal.
```

Product scoring inputs:

```text
Site data quality history
Query responsiveness
Safety reporting reliability
Document quality
Database cleanliness
PI/site responsiveness
Inspection-readiness signal
```

---

## 11.5 Design overview view

Extracted fields:

```text
Protocol title
Planned enrolment
Planned number of countries
Planned number of sites
Study design
Study schema
Endpoints
Patient population
Geography
Program name
Study number
Study phase
Therapeutic area
Indication
Study manager
Sourcing model
Clinical registry identifier
```

ClinSpace adaptation:

```text
Protocol Feasibility Input Page
```

Add derived metrics:

```text
Protocol complexity score
Eligibility restrictiveness score
Visit burden score
Procedure burden score
Competing trial pressure
Country startup difficulty
Site activation risk
Expected screen failure risk
```

---

# 12. RACI / Ownership Knowledge

Extracted activities:

```text
Early operational study design feasibility kickoff
HCP interviews
Site coordinator interviews
Patient advisory board
Patient advocacy group advisory board
Patient advocacy group feedback
Country landscape questionnaire
Eligibility modelling
Competitive landscape assessment
Country identification
Early enrolment modelling
Protocol complexity assessment
Insight review meeting
Feedback to consulted parties
```

Generic roles to use:

```text
Clinical Trial Lead
Clinical Operations Lead
Country Study Lead
Startup Lead
Protocol Lead
Clinical Design Lead
Medical Writing
Functional Experts
Patient Engagement Lead
Data Analytics Lead
CRO/Vendor Lead
Legal/Quality Reviewer
```

RACI values:

```text
Responsible
Accountable
Consulted
Informed
```

ClinSpace module:

```text
Feasibility RACI & Task Ownership Matrix
```

Fields:

```text
activity_id
activity_name
feasibility_phase
accountable_role
responsible_role
consulted_roles
informed_roles
due_date
evidence_required
status
escalation_owner
decision_dependency
```

---

# 13. Required Dashboard Pages

## 13.1 Portfolio feasibility cockpit

```text
Portfolio feasibility risk heatmap
Studies by phase
Studies by therapeutic area
Studies by risk status
Open feasibility decisions
Overdue feasibility actions
Protocol complexity distribution
Country feasibility risk
Enrolment forecast risk
```

## 13.2 Study feasibility summary

```text
Study intake summary
Feasibility recommendation
Key design assumptions
Country/site recommendation
Patient burden summary
Protocol complexity summary
Analytics outputs
Open risks
Decision log
```

## 13.3 Early feasibility workspace

```text
Workstream completion
Site insight progress
Patient insight progress
Country insight progress
Data analytics progress
Insights due before protocol gate
Open blockers
Evidence completeness
```

## 13.4 Recommendation decision dashboard

```text
Total recommendations
Accepted recommendations
Rejected recommendations
Partially accepted recommendations
Open follow-ups
Protocol-impacting recommendations
Recommendations by source
Recommendations by impact area
Closure rate
```

## 13.5 Analytics dashboard

```text
Analytics requested
Analytics completed
Recommendations accepted
Model outputs overridden
Alternative values entered
CRO assumptions challenged
Open analytics follow-ups
Forecast confidence
```

## 13.6 Protocol impact dashboard

```text
Eligibility changes
Assessment schedule changes
ICF updates
Patient burden changes
Country strategy changes
Site strategy changes
Unresolved design risks
Protocol sections impacted
```

## 13.7 Forecast vs actual dashboard

```text
Initial feasibility forecast
Approved baseline
Latest forecast
Actual recruitment
Deviation
Root cause
Updated assumption
Learning for future studies
```

---

# 14. Core Data Model

Minimum tables/entities:

```text
study
program
protocol_design
study_feasibility_intake
feasibility_workstream
feasibility_activity
feasibility_kickoff
study_design_question
hcp_interview
site_coordinator_interview
site_insight
patient_advisory_board
patient_advocacy_group_review
patient_insight
country_landscape_questionnaire
country_protocol_acceptability
country_site_candidate
analytics_request
eligibility_model
eligibility_parameter
competitive_landscape_assessment
country_identification
enrolment_model
protocol_complexity_assessment
feasibility_recommendation
decision_log
protocol_change_recommendation
risk_issue
mitigation_action
milestone_plan
milestone_actual
forecast_version
recruitment_forecast
recruitment_actual
kqi_metric
raci_activity
role_assignment
assumption_log
learning_log
```

Most important product tables:

```text
study_feasibility_intake
analytics_request
design_insight_tracker
feasibility_recommendation
decision_log
protocol_change_recommendation
forecast_version
recruitment_actual
learning_log
```

---

# 15. Key Product Differentiators

The strongest reusable differentiators from the 28 images:

```text
1. Protocol feasibility before protocol finalisation
2. Separate scientific, operational, patient, country, and data feasibility inputs
3. Traceable recommendation-to-decision workflow
4. Explicit rationale capture for accepted/rejected recommendations
5. Analytics linked to business decisions
6. Protocol impact tracking
7. Forecast vs actual execution learning
8. Historical site/country reliability scoring from operational quality data
```

Positioning statement:

```text
ClinSpace is not only a site feasibility tool.
It is a feasibility decision workspace that connects protocol design, patient/site/country insights, analytics, study-team decisions, and execution learning.
```

---

# 16. Productization Cautions

Do not reuse:

```text
Company branding
Internal logos
Named people
Original screenshots
Exact slide layouts
Exact spreadsheet templates
Internal acronyms without generalization
Specific trial IDs unless public
Specific internal project codes
Exact proprietary operating-model labels
```

Safe to reuse:

```text
Process pattern
Data fields
Decision workflow
Dashboard concepts
RACI logic
Generic role model
Analytics categories
Tracker structure
KPI categories
Closed-loop learning concept
```

---

# 17. Recommended Next Build Scope

For the next ClinSpace version, build these first:

```text
1. Study Feasibility Intake
2. Early Operational Feasibility Workspace
3. Design Insights Tracker
4. Analytics Request & Decision Log
5. Recommendation Decision Tracker
6. Protocol Impact Dashboard
7. Forecast vs Actual Learning View
```

Minimum viable workflow:

```text
Create study
→ Add protocol assumptions
→ Add site/patient/country/data insights
→ Generate recommendations
→ Record study-team decisions
→ Mark protocol impact
→ Produce feasibility package
→ Later compare forecast vs actual
```

This is the most complete reusable knowledge extracted from the 28 images.
