"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SearchBar from "@/components/SearchBar";
import RecordListItem from "@/components/RecordListItem";
import { getStoredTeacherName, setStoredTeacherName } from "@/lib/teacher-name";
import type { SerializedChildRecord } from "@/lib/records";

export default function RecordsListPage() {
  const router = useRouter();
  const [records, setRecords] = useState<SerializedChildRecord[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [teacherName, setTeacherName] = useState("");
  const [filterMode, setFilterMode] = useState<"mine" | "all">("all");
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");

  // localStorage는 클라이언트에서만 접근 가능 - 마운트 후에 읽어야 SSR 하이드레이션 불일치가 없다.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const stored = getStoredTeacherName();
    setTeacherName(stored);
    setFilterMode(stored ? "mine" : "all");
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const fetchRecords = useCallback(async (q: string, teacher: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (teacher) params.set("teacher", teacher);
      const res = await fetch(`/api/records${params.toString() ? `?${params}` : ""}`);
      if (!res.ok) throw new Error("목록을 불러오지 못했습니다.");
      setRecords(await res.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "목록을 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const teacherFilter = filterMode === "mine" ? teacherName : "";
    const timer = setTimeout(() => fetchRecords(query, teacherFilter), 250);
    return () => clearTimeout(timer);
  }, [query, filterMode, teacherName, fetchRecords]);

  async function handleDelete(id: string) {
    if (!confirm("이 기록을 삭제할까요? 되돌릴 수 없어요.")) return;
    const res = await fetch(`/api/records/${id}`, { method: "DELETE" });
    if (res.ok) {
      setRecords((prev) => prev.filter((r) => r.id !== id));
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  function handleSaveName() {
    const trimmed = nameDraft.trim();
    setTeacherName(trimmed);
    setStoredTeacherName(trimmed);
    setFilterMode(trimmed ? "mine" : "all");
    setEditingName(false);
  }

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">저장된 원아 기록</h1>
          <p className="mt-1 text-sm text-slate-500">언제든 다시 불러와 수정할 수 있어요.</p>
        </div>
        <div className="flex items-center gap-4 text-sm text-slate-400">
          <Link href="/records/settings" className="hover:text-slate-600">
            비밀번호 변경
          </Link>
          <button onClick={handleLogout} className="hover:text-slate-600">
            로그아웃
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
        {editingName ? (
          <div className="flex items-center gap-2">
            <input
              type="text"
              autoFocus
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
              placeholder="내 이름"
              className="rounded-lg border border-slate-300 px-2 py-1 text-sm focus:border-indigo-300 focus:outline-none"
            />
            <button onClick={handleSaveName} className="text-indigo-600 hover:underline">
              저장
            </button>
          </div>
        ) : (
          <div className="text-slate-500">
            내 이름: <span className="font-medium text-slate-700">{teacherName || "미설정"}</span>{" "}
            <button
              onClick={() => {
                setNameDraft(teacherName);
                setEditingName(true);
              }}
              className="ml-1 text-indigo-600 hover:underline"
            >
              변경
            </button>
          </div>
        )}

        <div className="flex overflow-hidden rounded-lg border border-slate-200">
          <button
            onClick={() => setFilterMode("mine")}
            disabled={!teacherName}
            className={`px-3 py-1.5 text-sm ${
              filterMode === "mine" ? "bg-indigo-600 text-white" : "bg-white text-slate-500"
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            내 기록
          </button>
          <button
            onClick={() => setFilterMode("all")}
            className={`px-3 py-1.5 text-sm ${
              filterMode === "all" ? "bg-indigo-600 text-white" : "bg-white text-slate-500"
            }`}
          >
            전체보기
          </button>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between gap-3">
        <SearchBar value={query} onChange={setQuery} />
        <Link
          href="/records/new"
          className="whitespace-nowrap rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          + 새 기록 작성
        </Link>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}

      {loading ? (
        <p className="text-sm text-slate-400">불러오는 중...</p>
      ) : records.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center text-sm text-slate-400">
          아직 저장된 기록이 없어요. &quot;새 기록 작성&quot;으로 시작해보세요.
        </p>
      ) : (
        <div className="space-y-3">
          {records.map((record) => (
            <RecordListItem key={record.id} record={record} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
