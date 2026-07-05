import { Document, Packer, Paragraph, HeadingLevel, TextRun } from "docx";
import { DOMAIN_LABELS, DOMAIN_ORDER } from "./knowledge-base/types";
import type { DomainTexts } from "@/types/record";

export interface DocxInput {
  childName: string;
  age: 3 | 4 | 5;
  domains: DomainTexts;
  summary: string;
  recordDate?: string;
}

export async function buildObservationDocx(input: DocxInput): Promise<Buffer> {
  const dateLabel =
    input.recordDate ?? new Date().toISOString().slice(0, 10);

  const children: Paragraph[] = [
    new Paragraph({
      text: "유아 행동관찰기록장",
      heading: HeadingLevel.TITLE,
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `이름: ${input.childName || "미입력"}    연령: 만 ${input.age}세    작성일: ${dateLabel}`,
        }),
      ],
      spacing: { after: 300 },
    }),
  ];

  for (const key of DOMAIN_ORDER) {
    children.push(
      new Paragraph({
        text: DOMAIN_LABELS[key],
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 100 },
      }),
      new Paragraph({
        children: [new TextRun({ text: input.domains[key] })],
        spacing: { after: 100 },
      })
    );
  }

  children.push(
    new Paragraph({
      text: "총평",
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 300, after: 100 },
    }),
    new Paragraph({
      children: [new TextRun({ text: input.summary })],
    })
  );

  const doc = new Document({
    sections: [{ children }],
  });

  return Packer.toBuffer(doc);
}
