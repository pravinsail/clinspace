import type { Metadata } from "next";
import Link from "next/link";
import { getConfiguredDataMode, toDataModeBadge } from "@/lib/data-mode";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClinSpace",
  description: "Clinical trial feasibility operations platform"
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const dataMode = getConfiguredDataMode();

  return (
    <html lang="en">
      <body>
        <div className="shell">
          <div className="shell__inner">
            <header className="topbar">
              <div className="brand">
                <span className="brand__eyebrow">ClinSpace</span>
                <strong className="brand__title">Feasibility Operations</strong>
              </div>
              <div className="topbar__meta">
                <span className={toDataModeBadge(dataMode)}>{dataMode}</span>
                <Link className="topbar__doc-link" href="/demo-runbook">
                  Demo Runbook
                </Link>
              </div>
              <nav className="nav">
                <Link href="/">Overview</Link>
                <Link href="/studies">Studies</Link>
                <Link href="/portfolio/country-feasibility">Country Feasibility</Link>
                <Link href="/portfolio/competition">Competition</Link>
                <Link href="/data-quality">Data Quality</Link>
              </nav>
            </header>
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
