"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SearchBar from "@/components/SearchBar";
import RecordListItem from "@/components/RecordListItem";
import type { SerializedChildRecord } from "@/lib/records";

export default function RecordsListPage() {
  const router = useRouter();
  const [records, setRecords] = useState<SerializedChildRecord[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = useCallback(async (q: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/records${q ? `?q=${encodeURIComponent(q)}` : ""}`);
      if (!res.ok) throw new Error("목록을 불러오지 못했습니다.");
      setRecords(await res.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "목록을 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => fetchRecords(query), 250);
    return () => clearTimeout(timer);
  }, [query, fetchRecords]);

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

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">저장된 원아 기록</h1>
          <p className="mt-1 text-sm text-slate-500">
            나만 볼 수 있는 기록이에요. 언제든 다시 불러와 수정할 수 있어요.
          </p>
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
