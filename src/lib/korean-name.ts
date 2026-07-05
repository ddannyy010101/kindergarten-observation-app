import type { DomainTexts } from "@/types/record";

const HANGUL_BASE = 0xac00;
const HANGUL_LAST = 0xd7a3;

function hasBatchim(char: string): boolean {
  const code = char.charCodeAt(0);
  if (code < HANGUL_BASE || code > HANGUL_LAST) return false;
  return (code - HANGUL_BASE) % 28 !== 0;
}

/** "○○(이)는" 형태를 실제 아이 이름 + 올바른 조사로 치환한다. */
export function applyChildName(text: string, childName: string): string {
  const name = childName.trim();
  if (!name) return text;

  const lastChar = name[name.length - 1];
  const withParticle = hasBatchim(lastChar) ? `${name}이는` : `${name}는`;

  return text.replaceAll("○○(이)는", withParticle).replaceAll("○○", name);
}

export function applyChildNameToDomains(domains: DomainTexts, childName: string): DomainTexts {
  return {
    physicalHealth: applyChildName(domains.physicalHealth, childName),
    communication: applyChildName(domains.communication, childName),
    socialRelations: applyChildName(domains.socialRelations, childName),
    natureExploration: applyChildName(domains.natureExploration, childName),
    artisticExperience: applyChildName(domains.artisticExperience, childName),
  };
}
