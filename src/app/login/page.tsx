"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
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

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, passwordConfirm }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "계정 생성에 실패했습니다.");
      router.push("/records");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "계정 생성에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  }

  function switchMode(next: "login" | "register") {
    setMode(next);
    setError(null);
    setPassword("");
    setPasswordConfirm("");
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex rounded-lg border border-slate-200 text-sm">
          <button
            onClick={() => switchMode("login")}
            className={`flex-1 rounded-l-lg py-2 ${
              mode === "login" ? "bg-indigo-600 text-white" : "text-slate-500"
            }`}
          >
            로그인
          </button>
          <button
            onClick={() => switchMode("register")}
            className={`flex-1 rounded-r-lg py-2 ${
              mode === "register" ? "bg-indigo-600 text-white" : "text-slate-500"
            }`}
          >
            계정 만들기
          </button>
        </div>

        <h1 className="text-xl font-bold text-slate-800">
          {mode === "login" ? "내 기록 보러 가기" : "내 계정 만들기"}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {mode === "login"
            ? "아이디와 비밀번호로 로그인하면 내가 저장한 기록만 볼 수 있어요."
            : "아이디와 비밀번호를 정해주세요. 다른 사람은 이 기록을 볼 수 없어요."}
        </p>

        <form onSubmit={mode === "login" ? handleLogin : handleRegister} className="mt-6 space-y-4">
          <input
            type="text"
            required
            autoFocus
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="아이디 (영문, 숫자)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-300 focus:outline-none"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="비밀번호"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-300 focus:outline-none"
          />
          {mode === "register" && (
            <input
              type="password"
              required
              minLength={4}
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              placeholder="비밀번호 확인"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-300 focus:outline-none"
            />
          )}
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading
              ? mode === "login"
                ? "확인 중..."
                : "만드는 중..."
              : mode === "login"
                ? "로그인"
                : "계정 만들고 시작하기"}
          </button>
        </form>

        <Link href="/" className="mt-6 block text-center text-sm text-slate-400 hover:text-slate-600">
          ← 처음으로
        </Link>
      </div>
    </div>
  );
}
