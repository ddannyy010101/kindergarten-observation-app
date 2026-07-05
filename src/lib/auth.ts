import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "./db";

export const SESSION_COOKIE_NAME = "kg_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30일
const SETTINGS_ID = 1;

function getSessionSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET 환경변수가 설정되어 있지 않습니다.");
  }
  return new TextEncoder().encode(secret);
}

export async function isPasscodeSet(): Promise<boolean> {
  const settings = await prisma.appSettings.findUnique({ where: { id: SETTINGS_ID } });
  return settings !== null;
}

export async function setPasscode(passcode: string): Promise<void> {
  const passcodeHash = await bcrypt.hash(passcode, 10);
  await prisma.appSettings.upsert({
    where: { id: SETTINGS_ID },
    create: { id: SETTINGS_ID, passcodeHash },
    update: { passcodeHash },
  });
}

export async function verifyPasscode(passcode: string): Promise<boolean> {
  const settings = await prisma.appSettings.findUnique({ where: { id: SETTINGS_ID } });
  if (!settings) {
    return false;
  }
  return bcrypt.compare(passcode, settings.passcodeHash);
}

export async function createSessionToken(): Promise<string> {
  return new SignJWT({ authenticated: true })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSessionSecretKey());
}

export async function verifySessionToken(token: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, getSessionSecretKey());
    return payload.authenticated === true;
  } catch {
    return false;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_MAX_AGE_SECONDS,
};
