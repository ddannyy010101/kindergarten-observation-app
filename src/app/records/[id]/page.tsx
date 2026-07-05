"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ResultsView from "@/components/ResultsView";
import type { SerializedChildRecord } from "@/lib/records";

export default function RecordDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [record, setRecord] = useState<SerializedChildRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/records/${id}`);
      if (cancelled) return;
      if (res.status === 404) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      const data = await res.json();
      setRecord(data);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleSave() {
    if (!record) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/records/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teacherName: record.teacherName,
          domains: record.domains,
          summary: record.summary,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "저장에 실패했습니다.");
      setRecord(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm("이 기록을 삭제할까요? 되돌릴 수 없어요.")) return;
    const res = await fetch(`/api/records/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/records");
    }
  }

  if (loading) {
    return <div className="flex-1 px-6 py-10 text-sm text-slate-400">불러오는 중...</div>;
  }

  if (notFound || !record) {
    return (
      <div className="flex-1 px-6 py-10">
        <p className="text-sm text-slate-500">기록을 찾을 수 없어요.</p>
        <Link href="/records" className="mt-2 inline-block text-sm text-indigo-600 hover:underline">
          ← 목록으로
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <Link href="/records" className="text-sm text-slate-400 hover:text-slate-600">
        ← 목록으로
      </Link>
      <h1 className="mt-1 text-2xl font-bold text-slate-800">{record.childName} 기록</h1>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
      )}

      <label className="mt-6 block max-w-xs">
        <span className="mb-1 block text-sm font-medium text-slate-600">담당 교사</span>
        <input
          type="text"
          required
          value={record.teacherName}
          onChange={(e) => setRecord({ ...record, teacherName: e.target.value })}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-300 focus:outline-none"
        />
      </label>

      <div className="mt-6">
        <ResultsView
          childName={record.childName}
          age={record.age}
          domains={record.domains}
          summary={record.summary}
          onDomainsChange={(domains) => setRecord({ ...record, domains })}
          onSummaryChange={(summary) => setRecord({ ...record, summary })}
          extraActions={
            <>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving ? "저장 중..." : "변경사항 저장"}
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-500 transition hover:bg-red-50"
              >
                삭제
              </button>
            </>
          }
        />
      </div>
    </div>
  );
}
