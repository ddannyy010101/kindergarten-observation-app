import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./db";

export const SESSION_COOKIE_NAME = "kg_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30일

function getSessionSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET 환경변수가 설정되어 있지 않습니다.");
  }
  return new TextEncoder().encode(secret);
}

export async function createTeacher(username: string, password: string): Promise<string> {
  const passwordHash = await bcrypt.hash(password, 10);
  const teacher = await prisma.teacher.create({
    data: { username, passwordHash },
  });
  return teacher.id;
}

export async function verifyTeacherLogin(
  username: string,
  password: string
): Promise<string | null> {
  const teacher = await prisma.teacher.findUnique({ where: { username } });
  if (!teacher) return null;
  const isValid = await bcrypt.compare(password, teacher.passwordHash);
  return isValid ? teacher.id : null;
}

export async function changeTeacherPassword(
  teacherId: string,
  currentPassword: string,
  newPassword: string
): Promise<boolean> {
  const teacher = await prisma.teacher.findUnique({ where: { id: teacherId } });
  if (!teacher) return false;
  const isValid = await bcrypt.compare(currentPassword, teacher.passwordHash);
  if (!isValid) return false;
  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.teacher.update({ where: { id: teacherId }, data: { passwordHash } });
  return true;
}

export async function createSessionToken(teacherId: string): Promise<string> {
  return new SignJWT({ teacherId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSessionSecretKey());
}

export async function verifySessionToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, getSessionSecretKey());
    return typeof payload.teacherId === "string" ? payload.teacherId : null;
  } catch {
    return null;
  }
}

/** Route Handler 안에서 현재 로그인한 teacherId를 가져온다 (proxy가 이미 유효성을 보장함). */
export async function getCurrentTeacherId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_MAX_AGE_SECONDS,
};
