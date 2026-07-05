import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentTeacherId } from "@/lib/auth";
import { recordUpdateSchema } from "@/lib/validation";
import { serializeChildRecord } from "@/lib/records";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const teacherId = await getCurrentTeacherId();
  if (!teacherId) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { id } = await params;
  const record = await prisma.childRecord.findFirst({ where: { id, teacherId } });
  if (!record) {
    return NextResponse.json({ error: "기록을 찾을 수 없습니다." }, { status: 404 });
  }
  return NextResponse.json(serializeChildRecord(record));
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const teacherId = await getCurrentTeacherId();
  if (!teacherId) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청 형식입니다." }, { status: 400 });
  }

  const parsed = recordUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "입력값을 확인해주세요." },
      { status: 400 }
    );
  }

  const { childName, age, recordDate, domainInputs, domains, summary } = parsed.data;

  const existing = await prisma.childRecord.findFirst({ where: { id, teacherId } });
  if (!existing) {
    return NextResponse.json({ error: "기록을 찾을 수 없습니다." }, { status: 404 });
  }

  const record = await prisma.childRecord.update({
    where: { id },
    data: {
      ...(childName !== undefined && { childName }),
      ...(age !== undefined && { age }),
      ...(recordDate !== undefined && { recordDate: new Date(recordDate) }),
      ...(domainInputs !== undefined && {
        inputPhysicalHealth: domainInputs.physicalHealth,
        inputCommunication: domainInputs.communication,
        inputSocialRelations: domainInputs.socialRelations,
        inputNatureExploration: domainInputs.natureExploration,
        inputArtisticExperience: domainInputs.artisticExperience,
      }),
      ...(domains !== undefined && {
        textPhysicalHealth: domains.physicalHealth,
        textCommunication: domains.communication,
        textSocialRelations: domains.socialRelations,
        textNatureExploration: domains.natureExploration,
        textArtisticExperience: domains.artisticExperience,
      }),
      ...(summary !== undefined && { textSummary: summary }),
    },
  });

  return NextResponse.json(serializeChildRecord(record));
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const teacherId = await getCurrentTeacherId();
  if (!teacherId) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { id } = await params;

  const existing = await prisma.childRecord.findFirst({ where: { id, teacherId } });
  if (!existing) {
    return NextResponse.json({ error: "기록을 찾을 수 없습니다." }, { status: 404 });
  }

  await prisma.childRecord.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
