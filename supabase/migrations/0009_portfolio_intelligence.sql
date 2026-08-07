-- Portfolio intelligence layer: country/competition/prevalence/investigator/historical
-- benchmark tables that sit alongside (not replacing) the per-study feasibility workspace
-- tables added in 0006. Everything here is additive.
--
-- Data-honesty convention, matching the rest of the repo (see lib/feasibility/mock-data.ts):
-- every table carries a `data_source` column so the app can render a confidence/assumption
-- badge instead of presenting reference/assumed numbers as verified fact.

create table if not exists clinspace.country_reference (
  country_code text primary key,
  country_name text not null,
  region text,
  regulatory_predictability_score numeric(5,2),
  typical_submission_to_approval_days integer,
  data_source text not null default 'assumed_reference',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint country_reference_data_source_valid
    check (data_source in ('assumed_reference', 'derived', 'verified'))
);

create table if not exists clinspace.indication_master (
  indication_id text primary key,
  indication_label text not null,
  therapeutic_area text,
  meddra_code text,
  mesh_code text,
  synonyms text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists clinspace.investigator_master (
  investigator_id text primary key,
  full_name text not null,
  specialty text,
  country_code text references clinspace.country_reference(country_code),
  prior_trial_count integer not null default 0,
  prior_indication_ids text[] not null default '{}',
  sponsor_relationship_count integer not null default 0,
  data_source text not null default 'assumed_reference',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint investigator_master_data_source_valid
    check (data_source in ('assumed_reference', 'derived', 'verified'))
);

alter table clinspace.site_master
  add column if not exists investigator_id text references clinspace.investigator_master(investigator_id);

create table if not exists clinspace.prevalence_model (
  prevalence_id uuid primary key default gen_random_uuid(),
  indication_id text not null references clinspace.indication_master(indication_id) on delete cascade,
  country_code text not null references clinspace.country_reference(country_code),
  incidence_per_100k numeric(10,2),
  annual_diagnosed_cases integer,
  estimated_eligible_patients integer,
  estimated_reachable_patients integer,
  confidence_level text not null default 'Low',
  data_source text not null default 'assumed_reference',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint prevalence_model_confidence_valid
    check (confidence_level in ('High', 'Medium', 'Low')),
  constraint prevalence_model_data_source_valid
    check (data_source in ('assumed_reference', 'derived', 'verified')),
  constraint prevalence_model_unique_indication_country
    unique (indication_id, country_code)
);

create table if not exists clinspace.competition_index (
  competition_id uuid primary key default gen_random_uuid(),
  source_study_id text not null,
  country_code text not null references clinspace.country_reference(country_code),
  active_competing_trials integer not null default 0,
  same_mechanism_trials integer not null default 0,
  same_site_overlap_estimate integer not null default 0,
  pressure_score numeric(5,2) not null default 0,
  computed_from text not null default 'ingested_marts',
  computed_at timestamptz not null default now(),
  notes text,
  constraint competition_index_computed_from_valid
    check (computed_from in ('ingested_marts', 'manual', 'assumed')),
  constraint competition_index_pressure_score_range
    check (pressure_score >= 0 and pressure_score <= 100),
  constraint competition_index_unique_study_country
    unique (source_study_id, country_code)
);

create table if not exists clinspace.historical_company_trials (
  historical_trial_id uuid primary key default gen_random_uuid(),
  indication_id text references clinspace.indication_master(indication_id),
  country_code text references clinspace.country_reference(country_code),
  reference_protocol_number text,
  enrollment_rate_actual_per_site_month numeric(8,2),
  screen_fail_rate_actual numeric(6,4),
  dropout_rate_actual numeric(6,4),
  site_activation_days_actual integer,
  outcome_summary text,
  data_source text not null default 'assumed_reference',
  created_at timestamptz not null default now(),
  constraint historical_company_trials_data_source_valid
    check (data_source in ('assumed_reference', 'derived', 'verified'))
);

create table if not exists clinspace.startup_timeline_history (
  timeline_id uuid primary key default gen_random_uuid(),
  country_code text not null references clinspace.country_reference(country_code),
  site_id text references clinspace.site_master(site_id) on delete set null,
  submission_to_approval_days integer,
  contract_days integer,
  siv_to_fpi_days integer,
  milestone_date date,
  data_source text not null default 'assumed_reference',
  created_at timestamptz not null default now(),
  constraint startup_timeline_history_data_source_valid
    check (data_source in ('assumed_reference', 'derived', 'verified'))
);

-- Raw component inputs behind the country score. The weighted total and tier are
-- computed at read time in lib/portfolio/country-scoring.ts (same deterministic,
-- recompute-on-read pattern as lib/feasibility/program-scoring.ts and site-scoring.ts),
-- not persisted here, so the ranking always reflects the latest inputs.
create table if not exists clinspace.country_feasibility_metrics (
  metric_id uuid primary key default gen_random_uuid(),
  source_study_id text not null,
  country_code text not null references clinspace.country_reference(country_code),
  indication_id text references clinspace.indication_master(indication_id),
  required_monthly_patients numeric(8,2),
  internal_experience_confidence text not null default 'Low',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint country_feasibility_metrics_confidence_valid
    check (internal_experience_confidence in ('High', 'Medium', 'Low')),
  constraint country_feasibility_metrics_unique_study_country
    unique (source_study_id, country_code)
);

-- Governed, timestamped snapshot of a published score -- distinct from the live
-- recomputation above. This is the audit-trail record: "what did we tell governance
-- the score was, and when." Written explicitly, not on every read.
create table if not exists clinspace.feasibility_scorecard (
  scorecard_id uuid primary key default gen_random_uuid(),
  scope_type text not null default 'country',
  source_study_id text not null,
  country_code text references clinspace.country_reference(country_code),
  patient_pool_score numeric(5,2),
  startup_score numeric(5,2),
  competition_score numeric(5,2),
  internal_experience_score numeric(5,2),
  external_experience_score numeric(5,2),
  regulatory_score numeric(5,2),
  weighted_total numeric(5,2) not null,
  tier text not null,
  top_risk text,
  recommendation text,
  rationale text,
  published_by text,
  published_at timestamptz not null default now(),
  constraint feasibility_scorecard_scope_valid
    check (scope_type in ('country', 'site', 'program')),
  constraint feasibility_scorecard_tier_valid
    check (tier in ('Tier 1', 'Tier 2', 'Tier 3', 'Tier 4'))
);

create table if not exists clinspace.evidence_links (
  evidence_link_id uuid primary key default gen_random_uuid(),
  linked_scope_type text not null,
  linked_scope_id text not null,
  source_name text not null,
  source_url text,
  evidence_grade text not null default 'Assumed/reference',
  captured_at timestamptz not null default now(),
  notes text,
  constraint evidence_links_grade_valid
    check (evidence_grade in ('Public verified', 'Assumed/reference', 'Internal derived', 'Manual estimate'))
);

create index if not exists prevalence_model_country_idx on clinspace.prevalence_model(country_code);
create index if not exists competition_index_study_idx on clinspace.competition_index(source_study_id);
create index if not exists country_feasibility_metrics_study_idx on clinspace.country_feasibility_metrics(source_study_id);
create index if not exists feasibility_scorecard_study_idx on clinspace.feasibility_scorecard(source_study_id, published_at desc);
create index if not exists evidence_links_scope_idx on clinspace.evidence_links(linked_scope_type, linked_scope_id);
create index if not exists startup_timeline_history_country_idx on clinspace.startup_timeline_history(country_code);
create index if not exists investigator_master_country_idx on clinspace.investigator_master(country_code);

drop trigger if exists country_reference_set_updated_at on clinspace.country_reference;
create trigger country_reference_set_updated_at
before update on clinspace.country_reference
for each row
execute function clinspace.set_updated_at();

drop trigger if exists indication_master_set_updated_at on clinspace.indication_master;
create trigger indication_master_set_updated_at
before update on clinspace.indication_master
for each row
execute function clinspace.set_updated_at();

drop trigger if exists investigator_master_set_updated_at on clinspace.investigator_master;
create trigger investigator_master_set_updated_at
before update on clinspace.investigator_master
for each row
execute function clinspace.set_updated_at();

drop trigger if exists prevalence_model_set_updated_at on clinspace.prevalence_model;
create trigger prevalence_model_set_updated_at
before update on clinspace.prevalence_model
for each row
execute function clinspace.set_updated_at();

drop trigger if exists country_feasibility_metrics_set_updated_at on clinspace.country_feasibility_metrics;
create trigger country_feasibility_metrics_set_updated_at
before update on clinspace.country_feasibility_metrics
for each row
execute function clinspace.set_updated_at();

-- Seed: reference data for the countries already used across the demo studies'
-- workspace assumptions (NCT00000001 US/DE, NCT00000002 US/ES/DE, NCT00000003 CA/DE/ES/GB)
-- plus a few common EU5 additions, so the portfolio view has enough breadth to rank.
insert into clinspace.country_reference (
  country_code, country_name, region, regulatory_predictability_score,
  typical_submission_to_approval_days, data_source, notes
)
values
  ('US', 'United States', 'North America', 72, 60, 'assumed_reference', 'Reference value pending real regulatory benchmark.'),
  ('DE', 'Germany', 'EU5', 80, 55, 'assumed_reference', 'Reference value pending real regulatory benchmark.'),
  ('ES', 'Spain', 'EU5', 74, 65, 'assumed_reference', 'Reference value pending real regulatory benchmark.'),
  ('GB', 'United Kingdom', 'Western Europe', 78, 58, 'assumed_reference', 'Reference value pending real regulatory benchmark.'),
  ('CA', 'Canada', 'North America', 76, 62, 'assumed_reference', 'Reference value pending real regulatory benchmark.'),
  ('FR', 'France', 'EU5', 70, 70, 'assumed_reference', 'Reference value pending real regulatory benchmark.'),
  ('IT', 'Italy', 'EU5', 66, 78, 'assumed_reference', 'Reference value pending real regulatory benchmark.'),
  ('NL', 'Netherlands', 'Western Europe', 82, 50, 'assumed_reference', 'Reference value pending real regulatory benchmark.'),
  ('SE', 'Sweden', 'Nordics', 84, 48, 'assumed_reference', 'Reference value pending real regulatory benchmark.'),
  ('PL', 'Poland', 'CEE', 68, 72, 'assumed_reference', 'Reference value pending real regulatory benchmark.'),
  ('BE', 'Belgium', 'Western Europe', 75, 60, 'assumed_reference', 'Reference value pending real regulatory benchmark.')
on conflict (country_code) do nothing;

insert into clinspace.indication_master (indication_id, indication_label, therapeutic_area, meddra_code, mesh_code, synonyms)
values
  ('ind-nsclc-egfr', 'EGFR-mutant NSCLC (3rd line)', 'Oncology', null, 'D002289', array['non-small cell lung cancer', 'EGFR+ NSCLC']),
  ('ind-gbm-idh-wt', 'Recurrent glioblastoma, IDH-wildtype', 'Oncology', null, 'D005909', array['glioblastoma multiforme', 'GBM']),
  ('ind-ra', 'Rheumatoid arthritis', 'Immunology', null, 'D001172', array['RA'])
on conflict (indication_id) do nothing;

-- Investigators split out of site_master.pi_name for the flagship seeded study (NCT00000002).
insert into clinspace.investigator_master (
  investigator_id, full_name, specialty, country_code, prior_trial_count,
  prior_indication_ids, sponsor_relationship_count, data_source
)
values
  ('inv-morgan-lee', 'Dr. Morgan Lee', 'Oncology', 'US', 14, array['ind-nsclc-egfr'], 3, 'assumed_reference'),
  ('inv-elena-rubio', 'Dr. Elena Rubio', 'Oncology', 'ES', 9, array['ind-nsclc-egfr'], 2, 'assumed_reference'),
  ('inv-jonas-klein', 'Dr. Jonas Klein', 'Oncology', 'DE', 4, array['ind-nsclc-egfr'], 0, 'assumed_reference'),
  ('inv-sara-patel', 'Dr. Sara Patel', 'Oncology', 'US', 2, array['ind-nsclc-egfr'], 0, 'assumed_reference')
on conflict (investigator_id) do nothing;

update clinspace.site_master set investigator_id = 'inv-morgan-lee' where site_id = 'S001';
update clinspace.site_master set investigator_id = 'inv-elena-rubio' where site_id = 'S002';
update clinspace.site_master set investigator_id = 'inv-jonas-klein' where site_id = 'S003';
update clinspace.site_master set investigator_id = 'inv-sara-patel' where site_id = 'S004';

insert into clinspace.prevalence_model (
  indication_id, country_code, incidence_per_100k, annual_diagnosed_cases,
  estimated_eligible_patients, estimated_reachable_patients, confidence_level, data_source, notes
)
values
  ('ind-nsclc-egfr', 'US', 5.4, 18000, 2200, 900, 'Medium', 'assumed_reference', 'Placeholder epidemiology assumption pending GLOBOCAN/SEER-sourced model.'),
  ('ind-nsclc-egfr', 'ES', 4.1, 3200, 420, 190, 'Medium', 'assumed_reference', 'Placeholder epidemiology assumption pending GLOBOCAN/SEER-sourced model.'),
  ('ind-nsclc-egfr', 'DE', 3.8, 4100, 480, 150, 'Low', 'assumed_reference', 'Placeholder epidemiology assumption pending GLOBOCAN/SEER-sourced model.')
on conflict (indication_id, country_code) do nothing;

-- Competition derived from the currently ingested ClinicalTrials.gov marts is exposed
-- via lib/portfolio/queries.ts (computeCompetitionFromMarts). These rows are the
-- fallback/example values shown until that computation has been run against a live mart.
insert into clinspace.competition_index (
  source_study_id, country_code, active_competing_trials, same_mechanism_trials,
  same_site_overlap_estimate, pressure_score, computed_from, notes
)
values
  ('NCT00000002', 'US', 6, 2, 2, 70, 'assumed', 'Placeholder pending live mart computation.'),
  ('NCT00000002', 'ES', 2, 1, 1, 35, 'assumed', 'Placeholder pending live mart computation.'),
  ('NCT00000002', 'DE', 3, 1, 1, 45, 'assumed', 'Placeholder pending live mart computation.')
on conflict (source_study_id, country_code) do nothing;

insert into clinspace.startup_timeline_history (country_code, submission_to_approval_days, contract_days, siv_to_fpi_days, data_source)
select v.country_code, v.submission_to_approval_days, v.contract_days, v.siv_to_fpi_days, v.data_source
from (
  values
    ('US', 45, 35, 20, 'assumed_reference'),
    ('ES', 60, 40, 25, 'assumed_reference'),
    ('DE', 50, 35, 20, 'assumed_reference')
) as v(country_code, submission_to_approval_days, contract_days, siv_to_fpi_days, data_source)
where not exists (
  select 1 from clinspace.startup_timeline_history existing
  where existing.country_code = v.country_code and existing.site_id is null
);

insert into clinspace.country_feasibility_metrics (source_study_id, country_code, indication_id, required_monthly_patients, internal_experience_confidence)
values
  ('NCT00000002', 'US', 'ind-nsclc-egfr', 4.0, 'Medium'),
  ('NCT00000002', 'ES', 'ind-nsclc-egfr', 4.0, 'Medium'),
  ('NCT00000002', 'DE', 'ind-nsclc-egfr', 4.0, 'Low')
on conflict (source_study_id, country_code) do nothing;

insert into clinspace.evidence_links (linked_scope_type, linked_scope_id, source_name, source_url, evidence_grade, notes)
select v.linked_scope_type, v.linked_scope_id, v.source_name, v.source_url, v.evidence_grade, v.notes
from (
  values
    ('competition', 'NCT00000002:US', 'ClinicalTrials.gov v2 API', 'https://clinicaltrials.gov/data-api/api', 'Public verified', 'Recruiting-trial counts derivable from ingested marts.'),
    ('prevalence', 'ind-nsclc-egfr:US', 'Placeholder epidemiology assumption', null, 'Assumed/reference', 'Replace with GLOBOCAN/SEER-sourced incidence model.')
) as v(linked_scope_type, linked_scope_id, source_name, source_url, evidence_grade, notes)
where not exists (
  select 1 from clinspace.evidence_links existing
  where existing.linked_scope_type = v.linked_scope_type and existing.linked_scope_id = v.linked_scope_id
);
