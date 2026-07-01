alter table clinspace.study_workspace_assumptions
  add column if not exists protocol_version text,
  add column if not exists target_active_sites integer,
  add column if not exists imaging_required text,
  add column if not exists central_lab_required boolean,
  add column if not exists pharmacy_required boolean,
  add column if not exists storage_requirement text,
  add column if not exists digital_component_required boolean,
  add column if not exists diversity_objective text,
  add column if not exists procedure_burden_score numeric(6,2),
  add column if not exists visit_burden_score numeric(6,2),
  add column if not exists eligibility_restrictiveness_score numeric(6,2),
  add column if not exists safety_monitoring_complexity_score numeric(6,2),
  add column if not exists data_capture_complexity_score numeric(6,2);

alter table clinspace.study_workspace_assumptions
  add constraint study_workspace_assumptions_target_active_sites_nonnegative
    check (target_active_sites is null or target_active_sites >= 0) not valid;

alter table clinspace.study_workspace_assumptions
  validate constraint study_workspace_assumptions_target_active_sites_nonnegative;

create table if not exists clinspace.feasibility_assessments (
  assessment_id uuid primary key default gen_random_uuid(),
  source_study_id text not null,
  protocol_number text not null,
  protocol_version text,
  assessment_name text not null,
  assessment_scope text not null,
  assessment_status text not null,
  requested_by text not null,
  assessment_owner text not null,
  target_decision_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint feasibility_assessments_scope_valid
    check (assessment_scope in ('Program', 'Protocol', 'Site', 'Program + Protocol + Site')),
  constraint feasibility_assessments_status_valid
    check (assessment_status in ('Draft', 'In Review', 'Blocked', 'Ready for Decision', 'Approved', 'Rejected', 'Handed Off', 'Archived'))
);

create table if not exists clinspace.document_requirements (
  document_requirement_id uuid primary key default gen_random_uuid(),
  document_name text not null unique,
  description text,
  default_protocol_required boolean not null default false,
  default_final_selection_required boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists clinspace.assessment_documents (
  assessment_document_id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references clinspace.feasibility_assessments(assessment_id) on delete cascade,
  document_requirement_id uuid not null references clinspace.document_requirements(document_requirement_id) on delete cascade,
  protocol_required boolean not null default false,
  final_selection_required boolean not null default false,
  status text not null,
  owner text,
  evidence_link text,
  version_date date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint assessment_documents_status_valid
    check (status in ('Missing', 'Draft available', 'Final available', 'Approved', 'Not applicable')),
  constraint assessment_documents_unique_requirement
    unique (assessment_id, document_requirement_id)
);

create table if not exists clinspace.program_feasibility_items (
  program_feasibility_item_id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references clinspace.feasibility_assessments(assessment_id) on delete cascade,
  check_name text not null,
  weight numeric(6,2) not null default 1.0,
  score numeric(6,2) not null default 0,
  confidence_level text not null,
  evidence_required text,
  evidence_status text not null,
  finding_summary text,
  risk_level text not null,
  blocker_flag boolean not null default false,
  mitigation_action text,
  owner text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint program_feasibility_confidence_valid
    check (confidence_level in ('High', 'Medium', 'Low')),
  constraint program_feasibility_evidence_status_valid
    check (evidence_status in ('Not started', 'Draft available', 'Verified', 'Approved', 'Obsolete')),
  constraint program_feasibility_risk_valid
    check (risk_level in ('Low', 'Medium', 'High', 'Critical'))
);

create table if not exists clinspace.site_master (
  site_id text primary key,
  source_study_id text not null,
  facility_name text not null,
  country text not null,
  city text,
  site_type text,
  pi_name text,
  pi_specialty text,
  preferred_site_flag boolean not null default false,
  prior_sponsor_experience boolean not null default false,
  diversity_reach text,
  contact_status text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists clinspace.site_capability_assessments (
  capability_assessment_id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references clinspace.feasibility_assessments(assessment_id) on delete cascade,
  site_id text not null references clinspace.site_master(site_id) on delete cascade,
  crc_support text,
  crc_fte numeric(6,2),
  pi_availability text,
  pharmacy_available boolean,
  storage_capability text,
  centrifuge_available boolean,
  sample_processing_available boolean,
  imaging_available text,
  central_lab_shipping_available boolean,
  edc_experience text,
  esource_readiness text,
  remote_monitoring_readiness text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint site_capability_unique_assessment_site
    unique (assessment_id, site_id)
);

create table if not exists clinspace.site_performance_profiles (
  performance_profile_id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references clinspace.feasibility_assessments(assessment_id) on delete cascade,
  site_id text not null references clinspace.site_master(site_id) on delete cascade,
  startup_days integer,
  performance_score numeric(6,2),
  startup_readiness_score numeric(6,2),
  quality_score numeric(6,2),
  enrollment_score numeric(6,2),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint site_performance_unique_assessment_site
    unique (assessment_id, site_id)
);

create table if not exists clinspace.protocol_site_assessments (
  protocol_site_assessment_id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references clinspace.feasibility_assessments(assessment_id) on delete cascade,
  site_id text not null references clinspace.site_master(site_id) on delete cascade,
  estimated_total_patients integer,
  estimated_eligible_patients integer,
  expected_screenings_per_month numeric(8,2),
  expected_randomizations_per_month numeric(8,2),
  expected_screen_failure_rate numeric(8,4),
  expected_dropout_rate numeric(8,4),
  competing_trials_count integer,
  referral_network_strength text,
  recruitment_plan_quality text,
  site_interest_level text,
  patient_estimate_confidence text,
  procedure_fit text,
  lab_fit text,
  pharmacy_fit text,
  imaging_fit text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint protocol_site_assessments_unique_assessment_site
    unique (assessment_id, site_id)
);

create table if not exists clinspace.feasibility_evidence (
  evidence_id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references clinspace.feasibility_assessments(assessment_id) on delete cascade,
  entity_type text not null,
  entity_id text not null,
  evidence_type text not null,
  evidence_source text not null,
  evidence_link text,
  evidence_owner text,
  evidence_version_date date,
  confidence_level text not null,
  supports_check text,
  status text not null default 'Available',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint feasibility_evidence_confidence_valid
    check (confidence_level in ('High', 'Medium', 'Low'))
);

create table if not exists clinspace.feasibility_blockers (
  blocker_id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references clinspace.feasibility_assessments(assessment_id) on delete cascade,
  entity_type text not null,
  entity_id text not null,
  blocker_type text not null,
  severity text not null,
  blocker_reason text not null,
  mitigation_action text,
  mitigation_owner text,
  mitigation_due_date date,
  mitigation_status text not null,
  reassessment_required boolean not null default false,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint feasibility_blockers_severity_valid
    check (severity in ('Low', 'Medium', 'High', 'Critical')),
  constraint feasibility_blockers_status_valid
    check (mitigation_status in ('Open', 'Mitigation Proposed', 'In Progress', 'Resolved', 'Accepted Risk', 'Closed'))
);

create table if not exists clinspace.governance_decisions (
  decision_id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references clinspace.feasibility_assessments(assessment_id) on delete cascade,
  decision_for text not null,
  decision_type text not null,
  decision_status text not null,
  approved_by text,
  decision_date date,
  decision_rationale text,
  conditions text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint governance_decisions_status_valid
    check (decision_status in ('Pending', 'Approved', 'Rejected', 'Conditional', 'Deferred'))
);

create table if not exists clinspace.handoff_packages (
  handoff_id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references clinspace.feasibility_assessments(assessment_id) on delete cascade,
  handoff_target_system text not null,
  handoff_package_type text not null,
  handoff_owner text,
  handoff_status text not null,
  handoff_date date,
  ctms_update_status text,
  etmf_update_status text,
  startup_tracker_status text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint handoff_packages_status_valid
    check (handoff_status in ('Not ready', 'Ready for handoff', 'Sent', 'Accepted', 'Closed / not applicable'))
);

create index if not exists feasibility_assessments_study_idx
  on clinspace.feasibility_assessments(source_study_id, updated_at desc);

create index if not exists assessment_documents_assessment_idx
  on clinspace.assessment_documents(assessment_id);

create index if not exists program_feasibility_items_assessment_idx
  on clinspace.program_feasibility_items(assessment_id);

create index if not exists site_master_study_idx
  on clinspace.site_master(source_study_id);

create index if not exists feasibility_evidence_assessment_idx
  on clinspace.feasibility_evidence(assessment_id);

create index if not exists feasibility_blockers_assessment_idx
  on clinspace.feasibility_blockers(assessment_id, mitigation_status);

create index if not exists governance_decisions_assessment_idx
  on clinspace.governance_decisions(assessment_id);

create index if not exists handoff_packages_assessment_idx
  on clinspace.handoff_packages(assessment_id);

drop trigger if exists feasibility_assessments_set_updated_at on clinspace.feasibility_assessments;
create trigger feasibility_assessments_set_updated_at
before update on clinspace.feasibility_assessments
for each row
execute function clinspace.set_updated_at();

drop trigger if exists assessment_documents_set_updated_at on clinspace.assessment_documents;
create trigger assessment_documents_set_updated_at
before update on clinspace.assessment_documents
for each row
execute function clinspace.set_updated_at();

drop trigger if exists program_feasibility_items_set_updated_at on clinspace.program_feasibility_items;
create trigger program_feasibility_items_set_updated_at
before update on clinspace.program_feasibility_items
for each row
execute function clinspace.set_updated_at();

drop trigger if exists site_master_set_updated_at on clinspace.site_master;
create trigger site_master_set_updated_at
before update on clinspace.site_master
for each row
execute function clinspace.set_updated_at();

drop trigger if exists site_capability_assessments_set_updated_at on clinspace.site_capability_assessments;
create trigger site_capability_assessments_set_updated_at
before update on clinspace.site_capability_assessments
for each row
execute function clinspace.set_updated_at();

drop trigger if exists site_performance_profiles_set_updated_at on clinspace.site_performance_profiles;
create trigger site_performance_profiles_set_updated_at
before update on clinspace.site_performance_profiles
for each row
execute function clinspace.set_updated_at();

drop trigger if exists protocol_site_assessments_set_updated_at on clinspace.protocol_site_assessments;
create trigger protocol_site_assessments_set_updated_at
before update on clinspace.protocol_site_assessments
for each row
execute function clinspace.set_updated_at();

drop trigger if exists feasibility_evidence_set_updated_at on clinspace.feasibility_evidence;
create trigger feasibility_evidence_set_updated_at
before update on clinspace.feasibility_evidence
for each row
execute function clinspace.set_updated_at();

drop trigger if exists feasibility_blockers_set_updated_at on clinspace.feasibility_blockers;
create trigger feasibility_blockers_set_updated_at
before update on clinspace.feasibility_blockers
for each row
execute function clinspace.set_updated_at();

drop trigger if exists governance_decisions_set_updated_at on clinspace.governance_decisions;
create trigger governance_decisions_set_updated_at
before update on clinspace.governance_decisions
for each row
execute function clinspace.set_updated_at();

drop trigger if exists handoff_packages_set_updated_at on clinspace.handoff_packages;
create trigger handoff_packages_set_updated_at
before update on clinspace.handoff_packages
for each row
execute function clinspace.set_updated_at();

insert into clinspace.document_requirements (
  document_name,
  description,
  default_protocol_required,
  default_final_selection_required
)
values
  ('Protocol / synopsis', 'Core protocol summary or synopsis for feasibility review.', true, true),
  ('Inclusion-exclusion criteria', 'Eligibility criteria package.', true, true),
  ('Schedule of activities', 'Visit schedule and burden definition.', true, true),
  ('Lab manual / lab requirements', 'Central or local lab operational requirements.', true, true),
  ('Pharmacy manual', 'Pharmacy preparation and dispensing requirements.', false, true),
  ('Imaging charter / imaging requirements', 'Imaging operations and read requirements.', false, true),
  ('Draft budget assumptions', 'Budget expectations to evaluate startup viability.', false, true),
  ('Recruitment strategy', 'Recruitment approach and evidence package.', true, true),
  ('CRF / eCRF draft', 'Data-capture design draft.', false, false),
  ('Vendor list', 'Confirmed vendor or outsourcing footprint.', false, false)
on conflict (document_name) do nothing;

insert into clinspace.study_workspace_assumptions (
  source_system,
  source_study_id,
  scenario_name,
  planned_site_count,
  planned_country_count,
  target_countries,
  recruitment_months,
  startup_days,
  irb_days,
  contract_days,
  site_activation_days,
  screen_fail_rate,
  dropout_rate,
  monthly_enrollment_target,
  protocol_version,
  target_active_sites,
  imaging_required,
  central_lab_required,
  pharmacy_required,
  storage_requirement,
  digital_component_required,
  diversity_objective,
  procedure_burden_score,
  visit_burden_score,
  eligibility_restrictiveness_score,
  safety_monitoring_complexity_score,
  data_capture_complexity_score,
  notes
)
values
  ('clinicaltrials_gov', 'NCT00000002', 'Baseline', 4, 3, array['US','ES','DE'], 18, 110, 35, 40, 35, 0.25, 0.10, 12, 'Draft v1.0', 4, 'MRI', true, true, '-80C', true, 'Improve access across US and EU populations.', 3.5, 3.2, 4.0, 3.5, 3.1, 'Baseline NSCLC feasibility scenario.'),
  ('clinicaltrials_gov', 'NCT00000002', 'Conservative', 3, 3, array['US','ES','DE'], 22, 135, 45, 50, 40, 0.32, 0.14, 8, 'Draft v1.0', 3, 'MRI', true, true, '-80C', true, 'Mitigate risk through smaller footprint.', 4.2, 4.0, 4.4, 4.0, 3.8, 'Conservative NSCLC scenario.'),
  ('clinicaltrials_gov', 'NCT00000002', 'Aggressive', 5, 3, array['US','ES','DE'], 16, 90, 25, 30, 30, 0.18, 0.08, 14, 'Draft v1.0', 5, 'MRI', true, true, '-80C', true, 'Expand access with stronger site mix.', 2.8, 2.5, 3.0, 2.9, 2.7, 'Aggressive NSCLC scenario.'),
  ('clinicaltrials_gov', 'NCT00000003', 'Baseline', 5, 4, array['CA','DE','ES','GB'], 14, 95, 30, 30, 35, 0.22, 0.09, 16, 'v1.3', 5, 'None', false, false, 'Ambient', false, 'Maintain geographic balance across approved countries.', 2.9, 2.7, 3.1, 2.8, 2.6, 'Baseline immunology scenario.')
on conflict do nothing;

insert into clinspace.feasibility_assessments (
  assessment_id,
  source_study_id,
  protocol_number,
  protocol_version,
  assessment_name,
  assessment_scope,
  assessment_status,
  requested_by,
  assessment_owner,
  target_decision_date
)
values
  ('a1000000-0000-0000-0000-000000000002', 'NCT00000002', 'CTF-ONC-201', 'Draft v1.0', 'NSCLC Flagship Assessment', 'Program + Protocol + Site', 'In Review', 'Clinical development lead', 'Feasibility lead', '2026-05-15')
on conflict (assessment_id) do nothing;

insert into clinspace.assessment_documents (
  assessment_id,
  document_requirement_id,
  protocol_required,
  final_selection_required,
  status,
  owner,
  evidence_link,
  version_date,
  notes
)
select
  'a1000000-0000-0000-0000-000000000002'::uuid,
  dr.document_requirement_id,
  dr.default_protocol_required,
  dr.default_final_selection_required,
  case dr.document_name
    when 'Imaging charter / imaging requirements' then 'Missing'
    when 'Recruitment strategy' then 'Missing'
    when 'Protocol / synopsis' then 'Approved'
    else 'Draft available'
  end,
  case dr.document_name
    when 'Imaging charter / imaging requirements' then 'Imaging vendor'
    when 'Recruitment strategy' then 'Recruitment lead'
    else 'Clinical scientist'
  end,
  null,
  date '2026-04-12',
  null
from clinspace.document_requirements dr
where dr.document_name in (
  'Protocol / synopsis',
  'Inclusion-exclusion criteria',
  'Schedule of activities',
  'Imaging charter / imaging requirements',
  'Recruitment strategy'
)
on conflict do nothing;

insert into clinspace.program_feasibility_items (
  assessment_id,
  check_name,
  weight,
  score,
  confidence_level,
  evidence_required,
  evidence_status,
  finding_summary,
  risk_level,
  blocker_flag,
  mitigation_action,
  owner
)
values
  ('a1000000-0000-0000-0000-000000000002', 'Disease / indication landscape',         0.15, 4.0, 'High',   'Landscape review',    'Approved',        'NSCLC precedent is strong.',                             'Low',    false, null,                                                   'Medical lead'),
  ('a1000000-0000-0000-0000-000000000002', 'Country / region feasibility',            0.15, 4.0, 'Medium', 'Country matrix',       'Draft available', 'US, ES, and DE remain viable.',                          'Medium', false, 'Refresh startup assumptions',                          'Feasibility lead'),
  ('a1000000-0000-0000-0000-000000000002', 'Patient epidemiology and geography',      0.20, 3.0, 'Medium', 'Epidemiology review',  'Verified',        'Recruitable population exists but is regionally uneven.','Medium', false, 'Bias site strategy toward academic centers',           'Epidemiology lead'),
  ('a1000000-0000-0000-0000-000000000002', 'Competitive trial landscape',             0.15, 2.8, 'Medium', 'Competition scan',     'Verified',        'Competition is high in top US sites.',                   'High',   false, 'Diversify country mix',                                'Clinical operations'),
  ('a1000000-0000-0000-0000-000000000002', 'Portfolio timeline and budget fit',       0.15, 3.5, 'High',   'Budget review',        'Draft available', 'Timeline is tight but manageable.',                      'Medium', false, 'Preserve contingency for startup delay',               'Finance'),
  ('a1000000-0000-0000-0000-000000000002', 'Vendor / CRO / operating model feasibility', 0.10, 3.7, 'Medium', 'Vendor model',     'Verified',        'Operating model is workable with existing vendors.',     'Medium', false, null,                                                   'Vendor lead'),
  ('a1000000-0000-0000-0000-000000000002', 'Diversity and access feasibility',        0.10, 2.6, 'Low',    'Access plan',         'Draft available', 'Diversity reach is weaker than target.',                 'High',   false, 'Add community sites and tailored outreach',            'Patient access lead')
on conflict do nothing;

insert into clinspace.site_master (
  site_id,
  source_study_id,
  facility_name,
  country,
  city,
  site_type,
  pi_name,
  pi_specialty,
  preferred_site_flag,
  prior_sponsor_experience,
  diversity_reach,
  contact_status
)
values
  ('S001', 'NCT00000002', 'Boston Thoracic Research Center', 'US', 'Boston', 'Academic', 'Dr. Morgan Lee', 'Oncology', true, true, 'High', 'Active'),
  ('S002', 'NCT00000002', 'Madrid Precision Oncology Unit', 'ES', 'Madrid', 'Hospital', 'Dr. Elena Rubio', 'Oncology', false, true, 'High', 'Active'),
  ('S003', 'NCT00000002', 'Berlin Lung Institute', 'DE', 'Berlin', 'Academic', 'Dr. Jonas Klein', 'Oncology', false, false, 'Medium', 'Active'),
  ('S004', 'NCT00000002', 'Phoenix Community Cancer Clinic', 'US', 'Phoenix', 'Community', 'Dr. Sara Patel', 'Oncology', false, false, 'High', 'Active')
on conflict (site_id) do nothing;

insert into clinspace.site_capability_assessments (
  assessment_id,
  site_id,
  crc_support,
  crc_fte,
  pi_availability,
  pharmacy_available,
  storage_capability,
  centrifuge_available,
  sample_processing_available,
  imaging_available,
  central_lab_shipping_available,
  edc_experience,
  esource_readiness,
  remote_monitoring_readiness
)
values
  ('a1000000-0000-0000-0000-000000000002', 'S001', 'Yes', 2.0, 'High', true, '-80C', true, true, 'MRI', true, 'High', 'Yes', 'Yes'),
  ('a1000000-0000-0000-0000-000000000002', 'S002', 'Yes', 1.5, 'High', true, '-80C', true, true, 'MRI', true, 'Medium', 'Partial', 'Yes'),
  ('a1000000-0000-0000-0000-000000000002', 'S003', 'Yes', 1.0, 'Medium', true, '-20C', true, true, 'CT', true, 'High', 'Yes', 'Yes'),
  ('a1000000-0000-0000-0000-000000000002', 'S004', 'Partial', 1.0, 'Low', false, '2-8C', true, true, 'MRI', false, 'Medium', 'No', 'Partial')
on conflict do nothing;

insert into clinspace.site_performance_profiles (
  assessment_id,
  site_id,
  startup_days,
  performance_score,
  startup_readiness_score,
  quality_score,
  enrollment_score,
  notes
)
values
  ('a1000000-0000-0000-0000-000000000002', 'S001', 72, 5.0, 5.0, 5.0, 5.0, null),
  ('a1000000-0000-0000-0000-000000000002', 'S002', 85, 4.2, 4.0, 4.1, 4.3, null),
  ('a1000000-0000-0000-0000-000000000002', 'S003', 105, 3.0, 3.0, 3.1, 2.9, null),
  ('a1000000-0000-0000-0000-000000000002', 'S004', 95, 3.5, 4.0, 3.2, 3.8, null)
on conflict do nothing;

insert into clinspace.protocol_site_assessments (
  assessment_id,
  site_id,
  estimated_total_patients,
  estimated_eligible_patients,
  expected_screenings_per_month,
  expected_randomizations_per_month,
  expected_screen_failure_rate,
  expected_dropout_rate,
  competing_trials_count,
  referral_network_strength,
  recruitment_plan_quality,
  site_interest_level,
  patient_estimate_confidence,
  procedure_fit,
  lab_fit,
  pharmacy_fit,
  imaging_fit
)
values
  ('a1000000-0000-0000-0000-000000000002', 'S001', 220, 38, 3.2, 1.8, 0.25, 0.08, 1, 'Strong', 'Strong', 'High', 'High', 'Full', 'Yes', 'Yes', 'Yes'),
  ('a1000000-0000-0000-0000-000000000002', 'S002', 180, 32, 2.8, 1.5, 0.27, 0.10, 1, 'Strong', 'Strong', 'High', 'Medium', 'Full', 'Yes', 'Yes', 'Yes'),
  ('a1000000-0000-0000-0000-000000000002', 'S003', 150, 18, 2.0, 0.9, 0.35, 0.12, 2, 'Partial', 'Good', 'Medium', 'Medium', 'Partial', 'Yes', 'Yes', 'Partial'),
  ('a1000000-0000-0000-0000-000000000002', 'S004', 140, 16, 1.8, 0.7, 0.38, 0.15, 1, 'Strong', 'Partial', 'Medium', 'Low', 'Partial', 'Partial', 'No', 'Yes')
on conflict do nothing;

insert into clinspace.feasibility_evidence (
  assessment_id,
  entity_type,
  entity_id,
  evidence_type,
  evidence_source,
  evidence_link,
  evidence_owner,
  evidence_version_date,
  confidence_level,
  supports_check,
  status
)
values
  ('a1000000-0000-0000-0000-000000000002', 'program', 'Disease / indication landscape', 'Landscape review', 'Medical review', 'evidence://landscape', 'Medical lead', '2026-04-08', 'High', 'Disease / indication landscape', 'Available'),
  ('a1000000-0000-0000-0000-000000000002', 'document', 'Imaging charter / imaging requirements', 'Vendor note', 'Imaging vendor', null, 'Imaging vendor', '2026-04-18', 'Low', 'Imaging charter / imaging requirements', 'Pending')
on conflict do nothing;

insert into clinspace.feasibility_blockers (
  assessment_id,
  entity_type,
  entity_id,
  blocker_type,
  severity,
  blocker_reason,
  mitigation_action,
  mitigation_owner,
  mitigation_due_date,
  mitigation_status,
  reassessment_required
)
values
  ('a1000000-0000-0000-0000-000000000002', 'document', 'Imaging charter / imaging requirements', 'Missing final-selection document', 'Critical', 'Imaging charter / requirements not yet available.', 'Obtain imaging charter or remove imaging requirement.', 'Imaging vendor', '2026-04-20', 'Open', true),
  ('a1000000-0000-0000-0000-000000000002', 'document', 'Recruitment strategy', 'Missing final-selection document', 'Critical', 'Recruitment strategy not yet available.', 'Publish recruitment strategy and confirm enrollment assumptions.', 'Recruitment lead', '2026-04-21', 'Open', true),
  ('a1000000-0000-0000-0000-000000000002', 'site', 'S004', 'Capability', 'High', 'Pharmacy required but unavailable.', 'Exclude site or confirm sponsor-supplied pharmacy model.', 'Clinical operations', '2026-04-24', 'Mitigation Proposed', true)
on conflict do nothing;

insert into clinspace.governance_decisions (
  assessment_id,
  decision_for,
  decision_type,
  decision_status,
  approved_by,
  decision_date,
  decision_rationale,
  conditions
)
values
  ('a1000000-0000-0000-0000-000000000002', 'Assessment', 'Intake', 'Approved', 'Feasibility lead', '2026-04-10', 'Scope and owner assigned.', null),
  ('a1000000-0000-0000-0000-000000000002', 'Program review', 'Program', 'Deferred', null, null, 'Competitive and diversity evidence need strengthening.', 'Refresh evidence and review.')
on conflict do nothing;

insert into clinspace.handoff_packages (
  assessment_id,
  handoff_target_system,
  handoff_package_type,
  handoff_owner,
  handoff_status,
  handoff_date,
  ctms_update_status,
  etmf_update_status,
  startup_tracker_status,
  notes
)
values
  ('a1000000-0000-0000-0000-000000000002', 'Study Startup / CTMS / eTMF', 'Site selection package + startup package', 'Startup lead', 'Not ready', null, null, null, 'Pending document gate', 'Blocked until final selection gate closes.')
on conflict do nothing;
