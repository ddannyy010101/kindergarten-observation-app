"use client";

import { useState } from "react";
import type { DomainTexts } from "@/types/record";

export default function ExportDocxButton({
  childName,
  age,
  domains,
  summary,
}: {
  childName: string;
  age: 3 | 4 | 5;
  domains: DomainTexts;
  summary: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleExport() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/export/docx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ childName, age, domains, summary }),
      });
      if (!res.ok) {
        throw new Error("내보내기에 실패했습니다.");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${childName || "행동관찰기록장"}_만${age}세.docx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setError("Word 파일 생성에 실패했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleExport}
        disabled={loading}
        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
      >
        {loading ? "내보내는 중..." : "Word로 내보내기"}
      </button>
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}
