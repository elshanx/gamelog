import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RowSkeleton } from "@/components/row-skeletons";
import { getCurrentUser } from "@/lib/api";
import { listReports } from "@/lib/moderation";
import { ReportCard } from "./report-card";

export const metadata: Metadata = {
  title: "Reports",
  description: "Open reports waiting for a moderator.",
  robots: { index: false, follow: false },
};

async function Reports() {
  const viewer = await getCurrentUser();
  const reports = viewer ? await listReports() : null;
  if (!reports) notFound();
  if (reports.length === 0) return <p className="py-4 text-mute">No open reports.</p>;
  return (
    <ul className="divide-y divide-rule">
      {reports.map((report) => (
        <li key={report.id}>
          <ReportCard report={report} />
        </li>
      ))}
    </ul>
  );
}

export default function ReportsPage() {
  return (
    <div className="page-width pb-10">
      <div className="max-w-[45rem]">
        <h1 className="border-b border-rule pt-5 pb-2 text-[0.9375rem] font-bold">Open reports</h1>
        <Suspense fallback={<RowSkeleton />}>
          <Reports />
        </Suspense>
      </div>
    </div>
  );
}
