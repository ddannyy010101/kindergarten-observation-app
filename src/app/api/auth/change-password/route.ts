import { NextResponse } from "next/server";
import { changeTeacherPassword, getCurrentTeacherId } from "@/lib/auth";
import { changePasswordSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const teacherId = await getCurrentTeacherId();
  if (!teacherId) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청 형식입니다." }, { status: 400 });
  }

  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "입력값을 확인해주세요." },
      { status: 400 }
    );
  }

  const ok = await changeTeacherPassword(
    teacherId,
    parsed.data.currentPassword,
    parsed.data.newPassword
  );
  if (!ok) {
    return NextResponse.json({ error: "현재 비밀번호가 올바르지 않아요." }, { status: 401 });
  }

  return NextResponse.json({ ok: true });
}
