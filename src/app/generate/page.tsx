"use client";

import { useState } from "react";
import Link from "next/link";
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

export default function GeneratePage() {
  const [values, setValues] = useState<ChildFormValues>(emptyValues);
  const [result, setResult] = useState<{ domains: DomainTexts; summary: string } | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          childAge: values.age,
          domainInputs: values.domainInputs,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "생성에 실패했습니다.");
      }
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

  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Link href="/" className="text-sm text-slate-400 hover:text-slate-600">
            ← 처음으로
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-800">1회성으로 바로 생성하기</h1>
          <p className="mt-1 text-sm text-slate-500">
            저장되지 않아요. 생성 후 복사하거나 Word 파일로 내려받아 사용하세요.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <ChildInputForm
          values={values}
          onChange={setValues}
          onSubmit={handleSubmit}
          loading={loading}
        />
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
          />
        </div>
      )}
    </div>
  );
}
