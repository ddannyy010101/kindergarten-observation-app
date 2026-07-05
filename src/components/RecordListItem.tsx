"use client";

import Link from "next/link";
import type { SerializedChildRecord } from "@/lib/records";

export default function RecordListItem({
  record,
  onDelete,
}: {
  record: SerializedChildRecord;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4">
      <Link href={`/records/${record.id}`} className="flex-1">
        <div className="font-semibold text-slate-800">{record.childName}</div>
        <div className="mt-0.5 text-xs text-slate-400">
          담당: {record.teacherName} · 만 {record.age}세 ·{" "}
          {new Date(record.recordDate).toLocaleDateString("ko-KR")} 작성 ·{" "}
          {new Date(record.updatedAt).toLocaleDateString("ko-KR")} 수정
        </div>
      </Link>
      <button
        type="button"
        onClick={() => onDelete(record.id)}
        className="ml-4 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-500 transition hover:bg-red-50"
      >
        삭제
      </button>
    </div>
  );
}
