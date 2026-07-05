import { NextResponse } from "next/server";
import { isPasscodeSet } from "@/lib/auth";

export async function GET() {
  const isSet = await isPasscodeSet();
  return NextResponse.json({ isSet });
}
