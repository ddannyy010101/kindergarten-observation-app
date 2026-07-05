import { NextResponse } from "next/server";
import { buildObservationDocx } from "@/lib/docx-builder";
import { exportDocxRequestSchema } from "@/lib/validation";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청 형식입니다." }, { status: 400 });
  }

  const parsed = exportDocxRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "입력값을 확인해주세요." },
      { status: 400 }
    );
  }

  try {
    const buffer = await buildObservationDocx(parsed.data);
    const fileName = encodeURIComponent(
      `${parsed.data.childName || "행동관찰기록장"}_만${parsed.data.age}세.docx`
    );

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename*=UTF-8''${fileName}`,
      },
    });
  } catch (error) {
    console.error("docx export error", error);
    return NextResponse.json(
      { error: "Word 파일 생성 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
