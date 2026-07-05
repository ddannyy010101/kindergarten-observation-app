import { NextResponse } from "next/server";
import { ApiError } from "@google/genai";
import { getGeminiClient, MODEL_ID } from "@/lib/gemini";
import { buildSystemPrompt, buildUserPrompt, observationResponseSchema } from "@/lib/prompt";
import { generateRequestSchema, generateResponseSchema } from "@/lib/validation";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청 형식입니다." }, { status: 400 });
  }

  const parsedRequest = generateRequestSchema.safeParse(body);
  if (!parsedRequest.success) {
    return NextResponse.json(
      { error: parsedRequest.error.issues[0]?.message ?? "입력값을 확인해주세요." },
      { status: 400 }
    );
  }

  const { childAge, domainInputs } = parsedRequest.data;

  try {
    const client = getGeminiClient();
    const response = await client.models.generateContent({
      model: MODEL_ID,
      contents: buildUserPrompt(domainInputs),
      config: {
        systemInstruction: buildSystemPrompt(childAge),
        responseMimeType: "application/json",
        responseJsonSchema: observationResponseSchema,
      },
    });

    const text = response.text;
    if (!text) {
      return NextResponse.json(
        { error: "AI 응답을 생성하지 못했습니다. 다시 시도해주세요." },
        { status: 502 }
      );
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(text);
    } catch {
      return NextResponse.json(
        { error: "AI 응답 형식이 올바르지 않습니다. 다시 시도해주세요." },
        { status: 502 }
      );
    }

    const parsedResponse = generateResponseSchema.safeParse(parsedJson);
    if (!parsedResponse.success) {
      return NextResponse.json(
        { error: "AI 응답 형식이 올바르지 않습니다. 다시 시도해주세요." },
        { status: 502 }
      );
    }

    return NextResponse.json(parsedResponse.data);
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 429) {
        return NextResponse.json(
          { error: "요청이 많아 잠시 후 다시 시도해주세요." },
          { status: 429 }
        );
      }
      return NextResponse.json(
        { error: "AI 생성 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요." },
        { status: 502 }
      );
    }
    console.error("generate route error", error);
    return NextResponse.json(
      { error: "알 수 없는 오류가 발생했습니다. 잠시 후 다시 시도해주세요." },
      { status: 500 }
    );
  }
}
