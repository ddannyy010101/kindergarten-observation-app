import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-3xl text-center">
        <h1 className="text-3xl font-bold text-slate-800 sm:text-4xl">
          행동관찰기록장 도우미
        </h1>
        <p className="mt-4 text-base text-slate-500 sm:text-lg">
          2019 개정 누리과정 기반으로, 짧은 키워드만 입력하면 전문적인 유아 행동관찰기록 문장을 작성해드려요.
        </p>

        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          <Link
            href="/login"
            className="group flex flex-col items-start gap-3 rounded-2xl border border-slate-200 bg-white p-8 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
          >
            <span className="text-3xl">🔒</span>
            <span className="text-xl font-semibold text-slate-800">
              기록 저장하고 관리하기
            </span>
            <span className="text-sm text-slate-500">
              원아별 기록을 저장해두고 언제든 다시 불러와 수정할 수 있어요. 비밀번호가 필요해요.
            </span>
            <span className="mt-2 text-sm font-medium text-indigo-600 group-hover:underline">
              시작하기 →
            </span>
          </Link>

          <Link
            href="/generate"
            className="group flex flex-col items-start gap-3 rounded-2xl border border-slate-200 bg-white p-8 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
          >
            <span className="text-3xl">⚡</span>
            <span className="text-xl font-semibold text-slate-800">
              1회성으로 바로 생성하기
            </span>
            <span className="text-sm text-slate-500">
              비밀번호 없이 바로 입력하고 생성해서 복사/다운로드만 하고 끝낼 수 있어요. 저장되지 않아요.
            </span>
            <span className="mt-2 text-sm font-medium text-emerald-600 group-hover:underline">
              시작하기 →
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
