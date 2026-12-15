import { Document, Page, Text } from "@react-pdf/renderer";
import { renderToBuffer } from "@react-pdf/renderer";
import type { CaseContent, InterviewAnswers } from "@/lib/schemas";
import { MultiParagraph, ParagraphBlock, styles } from "./shared";

function CaseDocument({
  caso,
  answers,
}: {
  caso: CaseContent;
  answers: InterviewAnswers;
}) {
  const closingBold = answers.modalidadCierre === "preguntas_negrita";

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>{caso.titulo}</Text>
        <Text style={styles.epigrafe}>{caso.epigrafe}</Text>
        <MultiParagraph text={caso.desarrollo} />
        {caso.preguntasCierre.map((q, i) => (
          <ParagraphBlock key={i} text={q} bold={closingBold} />
        ))}
      </Page>
    </Document>
  );
}

export async function buildCasePdf(
  caso: CaseContent,
  answers: InterviewAnswers
): Promise<Buffer> {
  return renderToBuffer(<CaseDocument caso={caso} answers={answers} />);
}
