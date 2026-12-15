import { Document, Packer, Paragraph, TextRun } from "docx";
import type { CaseContent, InterviewAnswers } from "@/lib/schemas";
import { markdownToParagraphs, titleParagraph } from "./shared";

export async function buildCaseDocx(
  caso: CaseContent,
  answers: InterviewAnswers
): Promise<Buffer> {
  const closingBold = answers.modalidadCierre === "preguntas_negrita";

  const doc = new Document({
    sections: [
      {
        children: [
          titleParagraph(caso.titulo),
          new Paragraph({
            spacing: { after: 300 },
            children: [new TextRun({ text: caso.epigrafe, italics: true })],
          }),
          ...markdownToParagraphs(caso.desarrollo),
          new Paragraph({ spacing: { before: 200 }, children: [] }),
          ...caso.preguntasCierre.map(
            (q) =>
              new Paragraph({
                spacing: { after: 140 },
                children: [new TextRun({ text: q, bold: closingBold })],
              })
          ),
        ],
      },
    ],
  });

  return Packer.toBuffer(doc);
}
