export type DomainKey =
  | "physicalHealth"
  | "communication"
  | "socialRelations"
  | "natureExploration"
  | "artisticExperience";

export type AgeKey = 3 | 4 | 5;

export interface DomainAgeEntry {
  domainNameKo: string;
  ageLabel: string;
  /** 2019 개정 누리과정 내용범주 — 연령통합형이므로 3개 연령에서 동일하게 유지 */
  contentCategories: string[];
  /** 이 연령대에서 기대되는 발달적 성숙도 (자기주도성, 언어/인지/사회성 복잡도) */
  developmentalDescriptors: string[];
  /** 교사가 사용할 법한 문체·수준을 보여주는 예시 문구 (그대로 출력하지 않고 톤 참고용) */
  examplePhrases: string[];
  /** 생성 시 유의사항 (결핍 프레이밍 금지 등) */
  cautionNotes?: string[];
}

export type KnowledgeBase = Record<DomainKey, Record<AgeKey, DomainAgeEntry>>;

export const DOMAIN_ORDER: DomainKey[] = [
  "physicalHealth",
  "communication",
  "socialRelations",
  "natureExploration",
  "artisticExperience",
];

export const DOMAIN_LABELS: Record<DomainKey, string> = {
  physicalHealth: "신체운동·건강",
  communication: "의사소통",
  socialRelations: "사회관계",
  natureExploration: "자연탐구",
  artisticExperience: "예술경험",
};
