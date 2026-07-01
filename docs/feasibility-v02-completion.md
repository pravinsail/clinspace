# ClinSpace Feasibility Workspace — v0.2 Completion Report

**Date:** 2026-04-18  
**Build status:** ✅ Zero TypeScript errors, all 10 feasibility routes registered

---

## What Was Delivered

### Role Coverage Matrix

| Role | Gap Before | Fix Applied |
|------|-----------|-------------|
| **CRA / Site Monitor** | Sites page showed raw text (Yes/High), no score breakdown | Per-component weighted scores (Access 25%, Fit 20%, Perf 15%, Startup 15%, Capacity 15%, Strategic 10%) with recommendation badge |
| **CRA / Site Monitor** | No capability data entry surface | Inline capability update forms per site on `/feasibility/sites` (pharmacy, centrifuge, EDC, imaging, storage, etc.) |
| **Clinical Scientist** | Program scoring was a black box | Weight%, Score, Contribution columns added; bar chart per item; weighted average formula applied |
| **Clinical Scientist** | Protocol fit table read-only | Per-site protocol fit forms on `/feasibility/protocol` (eligible patients, rand/month, screen failure %, dropout %, competing trials, interest, fit dimensions) |
| **Study Start-Up Manager** | Handoff page had no status update forms | Inline select + Save form per handoff row; shows CTMS/eTMF/startup sub-statuses; mock-mode notice |
| **Study Start-Up Manager** | Blockers only showed manual blockers (count mismatch) | Merged manual + rule-derived blockers with deduplication; inline status update for manual blockers |
| **Regulatory / Governance** | Governance page read-only | Inline status update per existing decision; "Record New Decision" form with full field set |
| **Medical Monitor** | Protocol page had no DB-write surface | Protocol fit forms per site wired to `saveProtocolFitAction` |
| **Data Manager / TMF** | Documents page read-only | Inline status select + Save per document row |
| **All roles** | Evidence page read-only | Add-evidence form with entityType, evidenceType, source, confidence, owner, link, supportsCheck |
| **All roles** | Dashboard lacked summary KPIs | Rewritten dashboard: status/readiness/openBlockers/nextAction metrics, gate status, recommendation mix bar chart, top sites, top blockers |

---

## Files Changed

### New Files
- `apps/web/app/studies/[sourceStudyId]/feasibility/actions.ts` — 7 server actions covering all feasibility write operations
- `apps/web/app/api/studies/[sourceStudyId]/feasibility/evidence/route.ts` — GET + POST for evidence register

### Modified Files
- `apps/web/lib/feasibility/types.ts` — added `weight` to `ProgramFeasibilityItem`; added `derivedBlockers` to `FeasibilityWorkspaceSnapshot`
- `apps/web/lib/feasibility/service.ts` — `buildReadiness` now returns and exposes `derivedBlockers`; both mock and DB snapshot builders updated
- `apps/web/lib/feasibility/mock-data.ts` — added NCT00000001 (GBM, mid-assessment) and NCT00000003 (Immunology, approved) full mock datasets; added `weight` to all program items
- `apps/web/lib/feasibility/program-scoring.ts` — true weighted average using `weight` field with unweighted fallback
- `apps/web/lib/feasibility/queries.ts` — added `weight` field; added `updateHandoffPackage`, `insertFeasibilityEvidence`, `upsertSiteCapabilityAssessment`, `upsertProtocolSiteAssessment`
- `supabase/migrations/0006_feasibility_workspace.sql` — added `weight` column to `program_feasibility_items`; updated seed data
- `apps/web/app/studies/[sourceStudyId]/feasibility/page.tsx` — full dashboard rewrite
- `apps/web/app/studies/[sourceStudyId]/feasibility/program/page.tsx` — weighted scoring, bar chart, contribution columns
- `apps/web/app/studies/[sourceStudyId]/feasibility/sites/page.tsx` — per-component scores, capability update forms
- `apps/web/app/studies/[sourceStudyId]/feasibility/blockers/page.tsx` — merged manual + derived, inline mitigation update
- `apps/web/app/studies/[sourceStudyId]/feasibility/documents/page.tsx` — gate metric cards, inline status update
- `apps/web/app/studies/[sourceStudyId]/feasibility/governance/page.tsx` — decision counts, inline update, new decision form
- `apps/web/app/studies/[sourceStudyId]/feasibility/handoff/page.tsx` — package metrics, inline status update
- `apps/web/app/studies/[sourceStudyId]/feasibility/evidence/page.tsx` — confidence badges, add-evidence form
- `apps/web/app/studies/[sourceStudyId]/feasibility/protocol/page.tsx` — forecast scenarios panel, per-site protocol fit forms

---

## Architecture Decisions

### Mock / DB Dual-Mode Pattern
All write surfaces are guarded by `isDatabaseConfigured()`. In mock mode, every page shows a yellow banner and write forms are hidden. No data loss risk.

### Derived Blockers Exposure
`buildReadiness()` previously computed derived blockers internally and discarded them. Return type was changed to `{ readiness, derivedBlockers }` and the blockers page now merges both lists with deduplication by `blockerId`, sorted by severity.

### Upsert Pattern
`site_capability_assessments` and `protocol_site_assessments` use `INSERT … ON CONFLICT (assessment_id, site_id) DO UPDATE` — idempotent, no UI state needed for "add vs edit" decision.

### Server Actions Binding
All forms use `.bind(null, sourceStudyId)` on server actions so the study ID is baked in before the form is sent. No hidden `sourceStudyId` field needed.

---

## Tech Debt

| Item | Priority | Notes |
|------|----------|-------|
| **No optimistic UI** | P1 | Every save causes a full server round-trip + revalidatePath. Add React `useOptimistic` or client-side state for immediate feedback. |
| **Capability form per site always visible** | P1 | With 10+ sites, the site page becomes a long scroll. Needs a collapsible accordion or a dedicated per-site edit drawer (requires Client Component). |
| **Rule-derived blockers can't be manually closed** | P1 | Derived blockers have no DB row so their status can't be updated. When a user fixes the root cause (e.g., uploads a document), the derived blocker disappears automatically — but there's no way to snooze or acknowledge it in the meantime. |
| **No pagination on evidence / blockers tables** | P2 | Will become unwieldy at 50+ items. Consider server-side pagination or virtual list. |
| **Weight sum not validated** | P2 | Program item weights are not validated to sum to 1.0. A bad seed or user entry could silently distort scoring. Add a DB check constraint or service-layer validation. |
| **Handoff date not settable from UI** | P2 | `handoff_date` is set automatically when status = "Sent". No way to override from the UI if the date needs correction. |
| **Evidence has no edit/delete** | P2 | Evidence rows can be added but not corrected. Need an update endpoint and inline edit form. |
| **Mock data does not cover all edge states** | P3 | NCT00000002 has partial data only. No mock study covers a "Rejected" final decision flow end-to-end. |
| **No audit trail** | P3 | No `updated_by` or `updated_at` is captured on most tables. Add DB triggers or application-level audit logging before production. |
| **`getRecruitmentForecastSnapshot` coupling** | P3 | Protocol page loads forecast snapshot directly; if forecast service is unavailable the whole page 404s. Should degrade gracefully. |

---

## Next Steps (Prioritized)

1. **Client Component accordions** — Wrap per-site capability/protocol forms in a `<details>` or client accordion so the sites page is scannable by default.
2. **Optimistic updates** — Add `useFormStatus` / `useOptimistic` to document, handoff, and governance update forms so users get instant visual confirmation.
3. **Derived blocker acknowledgement** — Add a `snoozed_until` or `acknowledged_by` column to `feasibility_blockers` so rule-derived blockers can be noted without being fully resolved.
4. **Evidence edit/delete** — Add `PATCH /api/.../evidence/[evidenceId]` and `DELETE` endpoints; add inline edit row toggle.
5. **Weight validation** — Add `CHECK (weight > 0 AND weight <= 1)` and an application-layer warning when the total weight across a study's program items deviates from 1.0 by more than 0.01.
6. **Role-based access control** — Governance and handoff status updates should require specific roles (e.g., only Governance Lead can approve). Wire Supabase RLS policies once roles are defined.
7. **Audit logging** — Add `created_by` / `updated_by` UUID columns (FK to `auth.users`) and `updated_at` timestamp on all mutable feasibility tables.
8. **NCT00000002 gap fill** — Complete the GBM study mock data (currently has partial program items and no protocol-fit or performance data) so it demonstrates the mid-assessment experience end-to-end.





Clinical Trial Feasibility
├── Program Feasibility
│   ├── Disease / indication landscape
│   ├── Country / region feasibility
│   ├── Patient epidemiology and geography
│   ├── Competitive trial landscape
│   ├── Portfolio timeline and budget fit
│   ├── Vendor / CRO / operating model feasibility
│   └── Diversity and access feasibility
│
├── Study / Protocol Feasibility
│   ├── Protocol design, rationale and endpoints
│   ├── Eligibility criteria and recruitable population
│   ├── Patient pathway, referral and screening logic
│   ├── Visit schedule, procedures and participant burden
│   ├── Safety, monitoring and CTQ risks
│   ├── Operational model: labs, imaging, pharmacy, DCT
│   ├── Data / digital system feasibility
│   └── Document package readiness
│
└── Site Feasibility
    ├── PI qualification and delegated team expertise
    ├── Local patient pool and recruitment evidence
    ├── Referral network and competing trial load
    ├── Facilities, staff, equipment and service capacity
    ├── Site startup readiness: IRB/EC, CTA, budget, training
    ├── Historical quality and inspection/audit performance
    ├── Financial and contracting feasibility
    └── Qualification call / visit validation

	Cross-cutting feasibility controls
├── Feasibility intake / request
├── Source data collection and evidence capture
├── Feasibility questionnaire / survey workflow
├── Scoring, blocker logic and confidence rating
├── Feasibility review / approval decision
├── Selected / not-selected / mitigation output
└── Handoff to study startup, site activation, CTMS and TMF/eTMF
