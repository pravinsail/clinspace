# MVP Scope

## Product Thesis

The MVP should prove one thing clearly:

Public trial data plus synthetic operational data can be transformed into an internal-style feasibility planning workflow.

## Included Modules

### Module 1. App Foundation

- frontend shell
- main navigation
- demo mode
- environment configuration

### Module 2. Source Ingestion

- import ClinicalTrials.gov API payloads
- upload CSV/Excel/JSON files
- raw source registry
- ingestion job tracking

### Module 3. Data Mapping and Normalization

- standard country mapping
- phase normalization
- status normalization
- date normalization
- site cleanup
- duplicate detection

### Module 4. Data Quality

- null checks
- duplicate checks
- inconsistent date/status checks
- unresolved mapping queue
- dataset quality score

### Module 5. Study Setup Workspace

- study metadata form
- enrollment target
- country mix
- planned site counts
- screen-fail, dropout, and startup assumptions

### Module 6. Internal Benchmark Engine

- similar-study matching
- historical enrollment curves
- startup cycle summaries
- site productivity ranges

### Module 7. Recruitment Forecast Engine

- baseline forecast
- optimistic and conservative scenarios
- monthly accrual curve
- FPI and LPI estimates

### Module 8. Scenario Manager

- save and clone scenarios
- compare scenarios
- mark baseline and recommended scenarios

### Module 9. Feasibility Dashboard

- study summary
- internal forecast
- startup risk
- enrollment risk
- scenario comparison

## Deferred Modules

- external benchmark overlays
- site and country scoring
- recommendation engine
- explainability layer
- collaboration workflow
- admin model configuration

## Delivery Order

### Phase 1

- app foundation
- source ingestion
- data normalization
- data quality
- study setup workspace

### Phase 2

- internal benchmark engine
- recruitment forecast engine
- scenario manager

### Phase 3

- feasibility dashboard
- exports

## Acceptance Criteria For MVP

The MVP is successful when a user can:

1. ingest at least one public study source and one synthetic ops source
2. inspect normalized study and site records
3. view data quality issues and failed mappings
4. create a study scenario with explicit assumptions
5. generate a recruitment forecast
6. compare at least two scenarios
7. see a single-page feasibility view for decision support
