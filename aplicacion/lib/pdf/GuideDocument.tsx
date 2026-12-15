import { Document, Page, renderToBuffer } from "@react-pdf/renderer";
import { Fragment } from "react";
import type { GuiaContent, InterviewAnswers } from "@/lib/schemas";
import { DocenteBadge, Heading, ParagraphBlock, styles, SubHeading } from "./shared";

function GuideDocument({
  guia,
  answers,
}: {
  guia: GuiaContent;
  answers: InterviewAnswers;
}) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <DocenteBadge />
        <Heading text={`Guía de debate socrático — ${answers.asignatura}`} />

        <SubHeading text="Pregunta disparadora" />
        <ParagraphBlock text={guia.preguntaDisparadora} />

        <Heading text="Secuencia de preguntas" />
        {guia.preguntas.map((p, i) => (
          <Fragment key={i}>
            <SubHeading text={`${i + 1}. ${p.pregunta}`} />
            <ParagraphBlock text={`Objetivo pedagógico: ${p.objetivo}`} />
          </Fragment>
        ))}

        <Heading text="Pregunta de cierre — para llevar" />
        <ParagraphBlock text={guia.preguntaCierre} />

        <Heading text="Notas para el docente" />
        <ParagraphBlock text={guia.notasDocente} />
      </Page>
    </Document>
  );
}

export async function buildGuidePdf(
  guia: GuiaContent,
  answers: InterviewAnswers
): Promise<Buffer> {
  return renderToBuffer(<GuideDocument guia={guia} answers={answers} />);
}
