"use client";

import CopyButton from "./CopyButton";

export default function DomainSection({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-semibold text-slate-800">{label}</h3>
        <CopyButton getText={() => value} />
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={5}
        className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm leading-6 text-slate-700 focus:border-indigo-300 focus:bg-white focus:outline-none"
      />
    </div>
  );
}
