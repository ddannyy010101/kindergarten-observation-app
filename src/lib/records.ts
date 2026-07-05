import type { ChildRecord } from "@prisma/client";
import type { DomainInputs, DomainTexts } from "@/types/record";

export interface SerializedChildRecord {
  id: string;
  childName: string;
  teacherName: string;
  age: 3 | 4 | 5;
  recordDate: string;
  domainInputs: DomainInputs;
  domains: DomainTexts;
  summary: string;
  createdAt: string;
  updatedAt: string;
}

export function serializeChildRecord(record: ChildRecord): SerializedChildRecord {
  return {
    id: record.id,
    childName: record.childName,
    teacherName: record.teacherName,
    age: record.age as 3 | 4 | 5,
    recordDate: record.recordDate.toISOString(),
    domainInputs: {
      physicalHealth: record.inputPhysicalHealth,
      communication: record.inputCommunication,
      socialRelations: record.inputSocialRelations,
      natureExploration: record.inputNatureExploration,
      artisticExperience: record.inputArtisticExperience,
    },
    domains: {
      physicalHealth: record.textPhysicalHealth,
      communication: record.textCommunication,
      socialRelations: record.textSocialRelations,
      natureExploration: record.textNatureExploration,
      artisticExperience: record.textArtisticExperience,
    },
    summary: record.textSummary,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}
