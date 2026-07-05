"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ChildInputForm, { ChildFormValues } from "@/components/ChildInputForm";
import ResultsView from "@/components/ResultsView";
import { applyChildName, applyChildNameToDomains } from "@/lib/korean-name";
import { getStoredTeacherName, setStoredTeacherName } from "@/lib/teacher-name";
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
  const [teacherName, setTeacherName] = useState("");
  const [values, setValues] = useState<ChildFormValues>(emptyValues);
  const [result, setResult] = useState<{ domains: DomainTexts; summary: string } | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // localStorage는 클라이언트에서만 접근 가능 - 마운트 후에 읽어야 SSR 하이드레이션 불일치가 없다.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTeacherName(getStoredTeacherName());
  }, []);

  function handleTeacherNameChange(name: string) {
    setTeacherName(name);
    setStoredTeacherName(name);
  }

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
          teacherName,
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
        <label className="mb-6 block max-w-xs">
          <span className="mb-1 block text-sm font-medium text-slate-600">담당 교사</span>
          <input
            type="text"
            required
            value={teacherName}
            onChange={(e) => handleTeacherNameChange(e.target.value)}
            placeholder="예: 이다은"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-300 focus:outline-none"
          />
          <span className="mt-1 block text-xs text-slate-400">
            이 브라우저에 저장돼서 다음에도 자동으로 채워져요.
          </span>
        </label>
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
                disabled={saving || !teacherName.trim()}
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
