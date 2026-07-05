import { physicalHealthByAge } from "./physical-health";
import { communicationByAge } from "./communication";
import { socialRelationsByAge } from "./social-relations";
import { natureExplorationByAge } from "./nature-exploration";
import { artisticExperienceByAge } from "./artistic-experience";
import type { AgeKey, DomainAgeEntry, DomainKey, KnowledgeBase } from "./types";

export const knowledgeBase: KnowledgeBase = {
  physicalHealth: physicalHealthByAge,
  communication: communicationByAge,
  socialRelations: socialRelationsByAge,
  natureExploration: natureExplorationByAge,
  artisticExperience: artisticExperienceByAge,
};

export function getEntry(domain: DomainKey, age: AgeKey): DomainAgeEntry {
  return knowledgeBase[domain][age];
}

export * from "./types";
