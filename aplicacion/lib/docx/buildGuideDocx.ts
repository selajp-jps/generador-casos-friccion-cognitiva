import { Document, Packer } from "docx";
import type { GuiaContent, InterviewAnswers } from "@/lib/schemas";
import {
  docenteBadgeParagraph,
  headingParagraph,
  plainParagraph,
  subheadingParagraph,
  titleParagraph,
} from "./shared";

export async function buildGuideDocx(
  guia: GuiaContent,
  answers: InterviewAnswers
): Promise<Buffer> {
  const doc = new Document({
    sections: [
      {
        children: [
          docenteBadgeParagraph(),
          titleParagraph(`Guía de debate socrático — ${answers.asignatura}`),

          headingParagraph("Pregunta disparadora"),
          plainParagraph(guia.preguntaDisparadora),

          headingParagraph("Secuencia de preguntas"),
          ...guia.preguntas.flatMap((p, i) => [
            subheadingParagraph(`${i + 1}. ${p.pregunta}`),
            plainParagraph(`Objetivo pedagógico: ${p.objetivo}`),
          ]),

          headingParagraph("Pregunta de cierre — para llevar"),
          plainParagraph(guia.preguntaCierre),

          headingParagraph("Notas para el docente"),
          plainParagraph(guia.notasDocente),
        ],
      },
    ],
  });

  return Packer.toBuffer(doc);
}
