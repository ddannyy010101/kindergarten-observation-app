import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { createSessionToken, createTeacher, sessionCookieOptions, SESSION_COOKIE_NAME } from "@/lib/auth";
import { registerSchema } from "@/lib/validation";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청 형식입니다." }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "입력값을 확인해주세요." },
      { status: 400 }
    );
  }

  let teacherId: string;
  try {
    teacherId = await createTeacher(parsed.data.username, parsed.data.password);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "이미 사용 중인 아이디예요." }, { status: 409 });
    }
    throw error;
  }

  const token = await createSessionToken(teacherId);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, token, sessionCookieOptions);
  return response;
}
