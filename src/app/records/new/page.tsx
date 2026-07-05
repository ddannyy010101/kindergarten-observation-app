"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ChildInputForm, { ChildFormValues } from "@/components/ChildInputForm";
import ResultsView from "@/components/ResultsView";
import { applyChildName, applyChildNameToDomains } from "@/lib/korean-name";
import type { DomainTexts } from "@/types/record";

const emptyValues: ChildFormValues = {
  childName: "",
  age: 4,
  domainInputs: {
    physicalHealth: "",
    communication: "",
    socialRelations: "",
    natureExploration: "",
    artisticExperience: "",
  },
};

export default function NewRecordPage() {
  const router = useRouter();
  const [values, setValues] = useState<ChildFormValues>(emptyValues);
  const [result, setResult] = useState<{ domains: DomainTexts; summary: string } | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ childAge: values.age, domainInputs: values.domainInputs }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "생성에 실패했습니다.");
      setResult({
        domains: applyChildNameToDomains(data.domains, values.childName),
        summary: applyChildName(data.summary, values.childName),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "생성에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!result) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          childName: values.childName,
          age: values.age,
          domainInputs: values.domainInputs,
          domains: result.domains,
          summary: result.summary,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "저장에 실패했습니다.");
      router.push(`/records/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <Link href="/records" className="text-sm text-slate-400 hover:text-slate-600">
        ← 목록으로
      </Link>
      <h1 className="mt-1 text-2xl font-bold text-slate-800">새 기록 작성</h1>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <ChildInputForm values={values} onChange={setValues} onSubmit={handleSubmit} loading={loading} />
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
      )}

      {result && (
        <div className="mt-8">
          <ResultsView
            childName={values.childName}
            age={values.age}
            domains={result.domains}
            summary={result.summary}
            onDomainsChange={(domains) => setResult({ ...result, domains })}
            onSummaryChange={(summary) => setResult({ ...result, summary })}
            extraActions={
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving ? "저장 중..." : "저장하기"}
              </button>
            }
          />
        </div>
      )}
    </div>
  );
}
