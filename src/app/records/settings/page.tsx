"use client";

import { useState } from "react";
import Link from "next/link";

export default function ChangePasswordPage() {
  const [currentPasscode, setCurrentPasscode] = useState("");
  const [newPasscode, setNewPasscode] = useState("");
  const [newPasscodeConfirm, setNewPasscodeConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPasscode, newPasscode, newPasscodeConfirm }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "비밀번호 변경에 실패했습니다.");
      setSuccess(true);
      setCurrentPasscode("");
      setNewPasscode("");
      setNewPasscodeConfirm("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "비밀번호 변경에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-sm flex-1 px-6 py-16">
      <Link href="/records" className="text-sm text-slate-400 hover:text-slate-600">
        ← 목록으로
      </Link>
      <h1 className="mt-1 text-xl font-bold text-slate-800">비밀번호 변경</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <input
          type="password"
          required
          value={currentPasscode}
          onChange={(e) => setCurrentPasscode(e.target.value)}
          placeholder="현재 비밀번호"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-300 focus:outline-none"
        />
        <input
          type="password"
          required
          minLength={4}
          value={newPasscode}
          onChange={(e) => setNewPasscode(e.target.value)}
          placeholder="새 비밀번호 (4자 이상)"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-300 focus:outline-none"
        />
        <input
          type="password"
          required
          minLength={4}
          value={newPasscodeConfirm}
          onChange={(e) => setNewPasscodeConfirm(e.target.value)}
          placeholder="새 비밀번호 확인"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-300 focus:outline-none"
        />
        {error && <p className="text-sm text-red-500">{error}</p>}
        {success && <p className="text-sm text-emerald-600">비밀번호가 변경됐어요.</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading ? "변경 중..." : "비밀번호 변경"}
        </button>
      </form>
    </div>
  );
}
