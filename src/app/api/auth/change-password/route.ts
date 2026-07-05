import { NextResponse } from "next/server";
import { setPasscode, verifyPasscode } from "@/lib/auth";
import { changePasscodeSchema } from "@/lib/validation";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청 형식입니다." }, { status: 400 });
  }

  const parsed = changePasscodeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "입력값을 확인해주세요." },
      { status: 400 }
    );
  }

  const isCurrentValid = await verifyPasscode(parsed.data.currentPasscode);
  if (!isCurrentValid) {
    return NextResponse.json({ error: "현재 비밀번호가 올바르지 않아요." }, { status: 401 });
  }

  await setPasscode(parsed.data.newPasscode);
  return NextResponse.json({ ok: true });
}
