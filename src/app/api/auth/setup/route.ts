import { NextResponse } from "next/server";
import {
  createSessionToken,
  isPasscodeSet,
  sessionCookieOptions,
  SESSION_COOKIE_NAME,
  setPasscode,
} from "@/lib/auth";
import { setupPasscodeSchema } from "@/lib/validation";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청 형식입니다." }, { status: 400 });
  }

  const parsed = setupPasscodeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "입력값을 확인해주세요." },
      { status: 400 }
    );
  }

  if (await isPasscodeSet()) {
    return NextResponse.json(
      { error: "이미 비밀번호가 설정되어 있어요. 로그인해주세요." },
      { status: 409 }
    );
  }

  await setPasscode(parsed.data.passcode);

  const token = await createSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, token, sessionCookieOptions);
  return response;
}
