"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";

const SECTIONS = [
  {
    label: "Dashboard",
    description: "Gate status, blockers, and next action",
    path: (id: string) => `/studies/${id}/feasibility`
  },
  {
    label: "Program",
    description: "Weighted scoring across 7 feasibility checks",
    path: (id: string) => `/studies/${id}/feasibility/program`
  },
  {
    label: "Documents",
    description: "Protocol document gates — what's missing",
    path: (id: string) => `/studies/${id}/feasibility/documents`
  },
  {
    label: "Sites",
    description: "Per-site scores and recommendation",
    path: (id: string) => `/studies/${id}/feasibility/sites`
  },
  {
    label: "Investigators",
    description: "Investigator ranking by trial history and sponsor relationships",
    path: (id: string) => `/studies/${id}/feasibility/investigators`
  },
  {
    label: "Protocol",
    description: "Site-level patient estimates and protocol fit",
    path: (id: string) => `/studies/${id}/feasibility/protocol`
  },
  {
    label: "Blockers",
    description: "All open blockers with owners and due dates",
    path: (id: string) => `/studies/${id}/feasibility/blockers`
  },
  {
    label: "Evidence",
    description: "Evidence items and confidence levels",
    path: (id: string) => `/studies/${id}/feasibility/evidence`
  },
  {
    label: "Governance",
    description: "Decision log and approval trail",
    path: (id: string) => `/studies/${id}/feasibility/governance`
  },
  {
    label: "Handoff",
    description: "CTMS, eTMF, and startup handoff status",
    path: (id: string) => `/studies/${id}/feasibility/handoff`
  }
] as const;

export function FeasibilityNav({ sourceStudyId }: { sourceStudyId: string }) {
  const pathname = usePathname();
  const activeIndex = SECTIONS.findIndex((section) => section.path(sourceStudyId) === pathname);
  const nextIndex = activeIndex >= 0 && activeIndex < SECTIONS.length - 1 ? activeIndex + 1 : -1;

  return (
    <div className="nav-list">
      <div className="nav-intro">
        <div className="nav-intro__header">
          <strong style={{ fontFamily: "sans-serif" }}>Guided path</strong>
          <div className="nav-intro__chips">
            <span className="nav-chip nav-chip--accent">You are here</span>
            <span className="nav-chip nav-chip--warn">Open next</span>
          </div>
        </div>
        <p>
          Move top to bottom. Each stop answers one question, and the next highlighted step
          shows where to go after the current page.
        </p>
      </div>

      {SECTIONS.map((section, i) => {
        const href = section.path(sourceStudyId);
        const isActive = pathname === href;
        const isDone = activeIndex > i;
        const isNext = nextIndex === i;
        const status = isActive ? "Current" : isNext ? "Next" : isDone ? "Done" : "Later";
        const stateClass = isActive ? "nav-card--current" : isNext ? "nav-card--next" : isDone ? "nav-card--done" : "nav-card--later";

        return (
          <Link
            key={href}
            href={href as Route}
            className={`nav-card ${stateClass}`}
          >
            <span className="nav-card__index">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span style={{ minWidth: 0 }}>
              <span className="nav-card__title">{section.label}</span>
              <span className="nav-card__desc">{section.description}</span>
            </span>
            <span className="nav-card__status">{status}</span>
          </Link>
        );
      })}
    </div>
  );
}
