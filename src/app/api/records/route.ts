import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentTeacherId } from "@/lib/auth";
import { recordCreateSchema } from "@/lib/validation";
import { serializeChildRecord } from "@/lib/records";

export async function GET(request: Request) {
  const teacherId = await getCurrentTeacherId();
  if (!teacherId) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim();

  const records = await prisma.childRecord.findMany({
    where: {
      teacherId,
      ...(query ? { childName: { contains: query, mode: "insensitive" } } : {}),
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(records.map(serializeChildRecord));
}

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

  const parsed = recordCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "입력값을 확인해주세요." },
      { status: 400 }
    );
  }

  const { childName, age, recordDate, domainInputs, domains, summary } = parsed.data;

  const record = await prisma.childRecord.create({
    data: {
      teacherId,
      childName,
      age,
      recordDate: recordDate ? new Date(recordDate) : new Date(),
      inputPhysicalHealth: domainInputs.physicalHealth,
      inputCommunication: domainInputs.communication,
      inputSocialRelations: domainInputs.socialRelations,
      inputNatureExploration: domainInputs.natureExploration,
      inputArtisticExperience: domainInputs.artisticExperience,
      textPhysicalHealth: domains.physicalHealth,
      textCommunication: domains.communication,
      textSocialRelations: domains.socialRelations,
      textNatureExploration: domains.natureExploration,
      textArtisticExperience: domains.artisticExperience,
      textSummary: summary,
    },
  });

  return NextResponse.json(serializeChildRecord(record), { status: 201 });
}
