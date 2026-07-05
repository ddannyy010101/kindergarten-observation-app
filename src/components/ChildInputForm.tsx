"use client";

import { DOMAIN_LABELS, DOMAIN_ORDER } from "@/lib/knowledge-base/types";
import type { DomainInputs } from "@/types/record";

const PLACEHOLDERS: Record<(typeof DOMAIN_ORDER)[number], string> = {
  physicalHealth: "예: 뛰어노는 것을 좋아함, 손 씻기를 스스로 하려고 함, 가위질을 조심스러워함",
  communication: "예: 하고 싶은 말을 짧은 문장으로 표현함, 그림책 읽어주면 집중해서 들음",
  socialRelations: "예: 친구에게 장난감을 양보함, 새로운 친구에게 낯을 가림",
  natureExploration: "예: 개미를 관찰하는 것을 좋아함, 블록으로 크기 비교하기를 즐김",
  artisticExperience: "예: 노래를 따라 부르는 것을 좋아함, 색연필로 자유롭게 그리기를 즐김",
};

export interface ChildFormValues {
  childName: string;
  age: 3 | 4 | 5;
  domainInputs: DomainInputs;
}

export default function ChildInputForm({
  values,
  onChange,
  onSubmit,
  loading,
}: {
  values: ChildFormValues;
  onChange: (values: ChildFormValues) => void;
  onSubmit: () => void;
  loading: boolean;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="space-y-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row">
        <label className="flex-1">
          <span className="mb-1 block text-sm font-medium text-slate-600">원아 이름</span>
          <input
            type="text"
            required
            value={values.childName}
            onChange={(e) => onChange({ ...values, childName: e.target.value })}
            placeholder="예: 김민준"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-300 focus:outline-none"
          />
        </label>

        <label>
          <span className="mb-1 block text-sm font-medium text-slate-600">연령</span>
          <select
            value={values.age}
            onChange={(e) =>
              onChange({ ...values, age: Number(e.target.value) as 3 | 4 | 5 })
            }
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-300 focus:outline-none"
          >
            <option value={3}>만 3세</option>
            <option value={4}>만 4세</option>
            <option value={5}>만 5세</option>
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {DOMAIN_ORDER.map((domainKey) => (
          <label key={domainKey} className="block">
            <span className="mb-1 block text-sm font-medium text-slate-600">
              {DOMAIN_LABELS[domainKey]}
            </span>
            <textarea
              required
              rows={3}
              value={values.domainInputs[domainKey]}
              onChange={(e) =>
                onChange({
                  ...values,
                  domainInputs: { ...values.domainInputs, [domainKey]: e.target.value },
                })
              }
              placeholder={PLACEHOLDERS[domainKey]}
              className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-300 focus:outline-none"
            />
          </label>
        ))}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {loading ? "생성 중..." : "생성하기"}
      </button>
    </form>
  );
}
