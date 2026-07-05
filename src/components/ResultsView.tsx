"use client";

import { DOMAIN_LABELS, DOMAIN_ORDER } from "@/lib/knowledge-base/types";
import type { DomainTexts } from "@/types/record";
import DomainSection from "./DomainSection";
import CopyButton from "./CopyButton";
import ExportDocxButton from "./ExportDocxButton";

export default function ResultsView({
  childName,
  age,
  domains,
  summary,
  onDomainsChange,
  onSummaryChange,
  extraActions,
}: {
  childName: string;
  age: 3 | 4 | 5;
  domains: DomainTexts;
  summary: string;
  onDomainsChange: (domains: DomainTexts) => void;
  onSummaryChange: (summary: string) => void;
  extraActions?: React.ReactNode;
}) {
  function getFullText() {
    const sections = DOMAIN_ORDER.map(
      (key) => `[${DOMAIN_LABELS[key]}]\n${domains[key]}`
    ).join("\n\n");
    return `${childName ? `${childName} (만 ${age}세) 행동관찰기록장\n\n` : ""}${sections}\n\n[총평]\n${summary}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="text-sm text-slate-500">
          <span className="font-semibold text-slate-800">{childName || "이름 미입력"}</span>
          {" · "}만 {age}세
        </div>
        <div className="flex flex-wrap gap-2">
          <CopyButton getText={getFullText} label="전체 복사" />
          <ExportDocxButton childName={childName} age={age} domains={domains} summary={summary} />
          {extraActions}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {DOMAIN_ORDER.map((key) => (
          <DomainSection
            key={key}
            label={DOMAIN_LABELS[key]}
            value={domains[key]}
            onChange={(value) => onDomainsChange({ ...domains, [key]: value })}
          />
        ))}
      </div>

      <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">총평</h3>
          <CopyButton getText={() => summary} />
        </div>
        <textarea
          value={summary}
          onChange={(e) => onSummaryChange(e.target.value)}
          rows={6}
          className="w-full resize-y rounded-lg border border-slate-200 bg-white p-3 text-sm leading-6 text-slate-700 focus:border-indigo-300 focus:outline-none"
        />
      </div>
    </div>
  );
}
