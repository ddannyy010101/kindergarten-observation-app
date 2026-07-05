export interface DomainInputs {
  physicalHealth: string;
  communication: string;
  socialRelations: string;
  natureExploration: string;
  artisticExperience: string;
}

export interface DomainTexts {
  physicalHealth: string;
  communication: string;
  socialRelations: string;
  natureExploration: string;
  artisticExperience: string;
}

export interface GenerateRequest {
  childAge: 3 | 4 | 5;
  domainInputs: DomainInputs;
}

export interface GenerateResponse {
  domains: DomainTexts;
  summary: string;
}
