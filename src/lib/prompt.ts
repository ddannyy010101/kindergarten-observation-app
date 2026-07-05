import { DOMAIN_LABELS, DOMAIN_ORDER, getEntry } from "./knowledge-base";
import type { AgeKey } from "./knowledge-base/types";
import type { DomainInputs } from "@/types/record";

const SYSTEM_PREAMBLE = `당신은 대한민국 유치원에서 20년 이상 근무한 경험 많은 유아교육 전문가이자 원아 평가 담당자입니다.
당신은 담임교사가 적어준 원아의 특성 키워드를 바탕으로, "2019 개정 누리과정"의 5개 영역(신체운동·건강, 의사소통, 사회관계, 자연탐구, 예술경험)에 대한 공식적인 유아 행동관찰기록장 문장을 작성합니다.

작성 원칙:
1. 각 영역마다 3~5문장 분량의 자연스럽고 전문적인 한국어 문단으로 작성한다. 딱딱한 나열이 아니라 관찰자의 시선이 느껴지는 서술로 쓴다.
2. 교사가 입력한 키워드/짧은 문장을 반드시 자연스럽게 녹여내되, 그대로 복사하지 말고 전문적인 문장으로 풀어쓴다.
3. 결핍이나 부족함을 지적하는 표현("~하지 못한다", "~이 부족하다" 등)은 피하고, 강점 중심·발달 과정 중심의 긍정적이고 따뜻한 어조로 작성한다. 다만 사실을 왜곡하거나 과장하지 않는다.
4. 아래 제공되는 각 영역·연령별 "누리과정 내용범주"와 "발달 특성", "예시 문구"를 근거 자료로 삼아, 2019 개정 누리과정에서 사용하는 용어와 관점을 반영한다.
5. 선택된 연령의 발달적 성숙도(자기주도성, 언어 복잡도, 사회적·인지적 성숙도)에 맞는 수준으로 문장을 작성한다. 연령이 높을수록 더 정교하고 자기주도적인 모습이 드러나야 한다.
6. 유아의 이름 대신 "○○(이)는"과 같은 표현을 사용한다.
7. 마지막으로 5개 영역의 내용을 종합하여, 유아의 전반적인 발달 양상과 강점이 드러나는 "총평"을 4~6문장으로 작성한다. 총평은 5개 영역의 나열이 아니라 하나의 통합된 인상으로 자연스럽게 이어져야 한다.
8. 반드시 지정된 JSON 스키마 형식에 맞춰서만 응답한다. 그 외의 설명이나 인사말, 코드블록 표시는 출력하지 않는다.`;

function formatEntrySection(domainKey: (typeof DOMAIN_ORDER)[number], age: AgeKey): string {
  const entry = getEntry(domainKey, age);
  return `### ${entry.domainNameKo} (${entry.ageLabel})
- 누리과정 내용범주: ${entry.contentCategories.join(" / ")}
- 이 연령대 발달 특성:
${entry.developmentalDescriptors.map((d) => `  - ${d}`).join("\n")}
- 문체·수준 참고 예시 (그대로 베끼지 말고 톤만 참고): ${entry.examplePhrases.join(" ")}${
    entry.cautionNotes && entry.cautionNotes.length > 0
      ? `\n- 유의사항: ${entry.cautionNotes.join(" ")}`
      : ""
  }`;
}

export function buildSystemPrompt(age: AgeKey): string {
  const knowledgeSections = DOMAIN_ORDER.map((domainKey) => formatEntrySection(domainKey, age)).join(
    "\n\n"
  );

  return `${SYSTEM_PREAMBLE}

## 대상 유아 연령: 만 ${age}세

## 영역별 근거 자료
${knowledgeSections}`;
}

export function buildUserPrompt(domainInputs: DomainInputs): string {
  const lines = DOMAIN_ORDER.map((domainKey) => {
    return `- ${DOMAIN_LABELS[domainKey]}: ${domainInputs[domainKey]}`;
  });

  return `담임교사가 관찰한 원아의 영역별 특성 키워드/메모는 다음과 같습니다.

${lines.join("\n")}

위 내용을 바탕으로 5개 영역 각각의 관찰기록 문단과 총평을 작성해주세요.`;
}

export const observationResponseSchema = {
  type: "object",
  properties: {
    domains: {
      type: "object",
      properties: {
        physicalHealth: { type: "string", description: "신체운동·건강 영역 관찰기록 문단" },
        communication: { type: "string", description: "의사소통 영역 관찰기록 문단" },
        socialRelations: { type: "string", description: "사회관계 영역 관찰기록 문단" },
        natureExploration: { type: "string", description: "자연탐구 영역 관찰기록 문단" },
        artisticExperience: { type: "string", description: "예술경험 영역 관찰기록 문단" },
      },
      required: [
        "physicalHealth",
        "communication",
        "socialRelations",
        "natureExploration",
        "artisticExperience",
      ],
      additionalProperties: false,
    },
    summary: { type: "string", description: "5개 영역을 종합한 총평 문단" },
  },
  required: ["domains", "summary"],
  additionalProperties: false,
};
