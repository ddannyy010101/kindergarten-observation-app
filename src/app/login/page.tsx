"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [isSet, setIsSet] = useState(false);

  const [passcode, setPasscode] = useState("");
  const [passcodeConfirm, setPasscodeConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/auth/status");
      const data = await res.json();
      setIsSet(data.isSet);
      setChecking(false);
    })();
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "로그인에 실패했습니다.");
      router.push("/records");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "로그인에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSetup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode, passcodeConfirm }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "비밀번호 설정에 실패했습니다.");
      router.push("/records");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "비밀번호 설정에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return <div className="flex-1 px-6 py-16 text-center text-sm text-slate-400">불러오는 중...</div>;
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        {isSet ? (
          <>
            <h1 className="text-xl font-bold text-slate-800">저장 모드 비밀번호</h1>
            <p className="mt-2 text-sm text-slate-500">
              원아 기록은 민감한 개인정보라 비밀번호로 보호하고 있어요.
            </p>
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <input
                type="password"
                required
                autoFocus
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="비밀번호"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-300 focus:outline-none"
              />
              {error && <p className="text-sm text-red-500">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {loading ? "확인 중..." : "입장하기"}
              </button>
            </form>
          </>
        ) : (
          <>
            <h1 className="text-xl font-bold text-slate-800">저장 모드 비밀번호 설정</h1>
            <p className="mt-2 text-sm text-slate-500">
              아직 비밀번호가 설정되지 않았어요. 저장 모드에서 사용할 비밀번호를 처음으로
              직접 정해주세요.
            </p>
            <form onSubmit={handleSetup} className="mt-6 space-y-4">
              <input
                type="password"
                required
                autoFocus
                minLength={4}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="새 비밀번호 (4자 이상)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-300 focus:outline-none"
              />
              <input
                type="password"
                required
                minLength={4}
                value={passcodeConfirm}
                onChange={(e) => setPasscodeConfirm(e.target.value)}
                placeholder="새 비밀번호 확인"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-300 focus:outline-none"
              />
              {error && <p className="text-sm text-red-500">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {loading ? "설정 중..." : "비밀번호 설정하고 시작하기"}
              </button>
            </form>
          </>
        )}

        <Link href="/" className="mt-6 block text-center text-sm text-slate-400 hover:text-slate-600">
          ← 처음으로
        </Link>
      </div>
    </div>
  );
}
