import { z } from "zod";

export const domainInputsSchema = z.object({
  physicalHealth: z.string().trim().min(1, "신체운동·건강 영역 내용을 입력해주세요."),
  communication: z.string().trim().min(1, "의사소통 영역 내용을 입력해주세요."),
  socialRelations: z.string().trim().min(1, "사회관계 영역 내용을 입력해주세요."),
  natureExploration: z.string().trim().min(1, "자연탐구 영역 내용을 입력해주세요."),
  artisticExperience: z.string().trim().min(1, "예술경험 영역 내용을 입력해주세요."),
});

export const generateRequestSchema = z.object({
  childAge: z.union([z.literal(3), z.literal(4), z.literal(5)]),
  domainInputs: domainInputsSchema,
});

export const domainTextsSchema = z.object({
  physicalHealth: z.string().min(1),
  communication: z.string().min(1),
  socialRelations: z.string().min(1),
  natureExploration: z.string().min(1),
  artisticExperience: z.string().min(1),
});

export const generateResponseSchema = z.object({
  domains: domainTextsSchema,
  summary: z.string().min(1),
});

export type GenerateRequestInput = z.infer<typeof generateRequestSchema>;
export type GenerateResponseOutput = z.infer<typeof generateResponseSchema>;

export const exportDocxRequestSchema = z.object({
  childName: z.string().trim().default(""),
  age: z.union([z.literal(3), z.literal(4), z.literal(5)]),
  domains: domainTextsSchema,
  summary: z.string().min(1),
  recordDate: z.string().optional(),
});

export type ExportDocxRequestInput = z.infer<typeof exportDocxRequestSchema>;

export const recordCreateSchema = z.object({
  childName: z.string().trim().min(1, "원아 이름을 입력해주세요."),
  teacherName: z.string().trim().min(1, "담당 교사 이름을 입력해주세요."),
  age: z.union([z.literal(3), z.literal(4), z.literal(5)]),
  recordDate: z.string().optional(),
  domainInputs: domainInputsSchema,
  domains: domainTextsSchema,
  summary: z.string().min(1),
});

export const recordUpdateSchema = z.object({
  childName: z.string().trim().min(1).optional(),
  teacherName: z.string().trim().min(1).optional(),
  age: z.union([z.literal(3), z.literal(4), z.literal(5)]).optional(),
  recordDate: z.string().optional(),
  domainInputs: domainInputsSchema.optional(),
  domains: domainTextsSchema.optional(),
  summary: z.string().min(1).optional(),
});

export type RecordCreateInput = z.infer<typeof recordCreateSchema>;
export type RecordUpdateInput = z.infer<typeof recordUpdateSchema>;

const passcodeField = z
  .string()
  .min(4, "비밀번호는 4자 이상이어야 해요.")
  .max(72, "비밀번호는 72자 이하로 입력해주세요.");

export const setupPasscodeSchema = z
  .object({
    passcode: passcodeField,
    passcodeConfirm: z.string(),
  })
  .refine((data) => data.passcode === data.passcodeConfirm, {
    message: "비밀번호가 서로 일치하지 않아요.",
    path: ["passcodeConfirm"],
  });

export const loginSchema = z.object({
  passcode: z.string().min(1, "비밀번호를 입력해주세요."),
});

export const changePasscodeSchema = z
  .object({
    currentPasscode: z.string().min(1, "현재 비밀번호를 입력해주세요."),
    newPasscode: passcodeField,
    newPasscodeConfirm: z.string(),
  })
  .refine((data) => data.newPasscode === data.newPasscodeConfirm, {
    message: "새 비밀번호가 서로 일치하지 않아요.",
    path: ["newPasscodeConfirm"],
  });
