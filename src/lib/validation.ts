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
  age: z.union([z.literal(3), z.literal(4), z.literal(5)]),
  recordDate: z.string().optional(),
  domainInputs: domainInputsSchema,
  domains: domainTextsSchema,
  summary: z.string().min(1),
});

export const recordUpdateSchema = z.object({
  childName: z.string().trim().min(1).optional(),
  age: z.union([z.literal(3), z.literal(4), z.literal(5)]).optional(),
  recordDate: z.string().optional(),
  domainInputs: domainInputsSchema.optional(),
  domains: domainTextsSchema.optional(),
  summary: z.string().min(1).optional(),
});

export type RecordCreateInput = z.infer<typeof recordCreateSchema>;
export type RecordUpdateInput = z.infer<typeof recordUpdateSchema>;

const usernameField = z
  .string()
  .trim()
  .min(2, "아이디는 2자 이상이어야 해요.")
  .max(30, "아이디는 30자 이하로 입력해주세요.")
  .regex(/^[a-zA-Z0-9_-]+$/, "아이디는 영문, 숫자, -, _ 만 사용할 수 있어요.");

const passwordField = z
  .string()
  .min(4, "비밀번호는 4자 이상이어야 해요.")
  .max(72, "비밀번호는 72자 이하로 입력해주세요.");

export const registerSchema = z
  .object({
    username: usernameField,
    password: passwordField,
    passwordConfirm: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "비밀번호가 서로 일치하지 않아요.",
    path: ["passwordConfirm"],
  });

export const loginSchema = z.object({
  username: z.string().trim().min(1, "아이디를 입력해주세요."),
  password: z.string().min(1, "비밀번호를 입력해주세요."),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "현재 비밀번호를 입력해주세요."),
    newPassword: passwordField,
    newPasswordConfirm: z.string(),
  })
  .refine((data) => data.newPassword === data.newPasswordConfirm, {
    message: "새 비밀번호가 서로 일치하지 않아요.",
    path: ["newPasswordConfirm"],
  });
