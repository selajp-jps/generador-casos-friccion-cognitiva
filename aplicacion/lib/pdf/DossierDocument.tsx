import { Document, Page, renderToBuffer } from "@react-pdf/renderer";
import type { Apropiacion, DossierContent, InterviewAnswers } from "@/lib/schemas";
import {
  BulletList,
  DocenteBadge,
  Heading,
  Meta,
  ParagraphBlock,
  styles,
  SubHeading,
} from "./shared";

const EXTENSION_LABELS: Record<InterviewAnswers["extension"], string> = {
  breve: "Breve (800–1200 palabras)",
  estandar: "Estándar (1200–1800 palabras)",
  extendido: "Extendido (1800–2500 palabras)",
};

function DossierDocument({
  dossier,
  answers,
  apropiacion,
  bibliografiaAncla,
  actividadPostLectura,
  minimal = false,
}: {
  dossier: DossierContent;
  answers: InterviewAnswers;
  apropiacion: Apropiacion;
  bibliografiaAncla: string[] | null;
  actividadPostLectura: string | null;
  minimal?: boolean;
}) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <DocenteBadge />
        <Meta label="Asignatura" value={answers.asignatura} />
        <Meta label="Campo disciplinar" value={answers.campoDisciplinar} />
        <Meta label="Nivel" value={answers.nivel} />
        <Meta label="Universidad" value={answers.universidad} />
        <Meta label="Extensión" value={EXTENSION_LABELS[answers.extension]} />

        {minimal ? (
          <ParagraphBlock text="El docente eligió descargar solo el caso para estudiantes. Esta ficha mínima existe únicamente para conservar la nota de apropiación del ejercicio." />
        ) : (
          <>
            <Heading text="Idea base" />
            <ParagraphBlock text={dossier.ideaBase} />

            <Heading text="Andamiaje pedagógico" />
            <SubHeading text="Conceptos en tensión" />
            <BulletList items={dossier.conceptosEnTension} />
            <SubHeading text="Habilidades de pensamiento crítico movilizadas" />
            <BulletList items={dossier.habilidadesMovilizadas} />
            <SubHeading text="Fricción cognitiva" />
            <ParagraphBlock text={dossier.friccion} />
            <SubHeading text="Dilema abierto" />
            <ParagraphBlock text={dossier.dilemaAbierto} />
            <SubHeading text="Kit de aula" />
            <BulletList items={dossier.kitAula} />

            {bibliografiaAncla && bibliografiaAncla.length > 0 && (
              <>
                <Heading text="Bibliografía ancla" />
                <BulletList items={bibliografiaAncla} />
              </>
            )}

            {actividadPostLectura && (
              <>
                <Heading text="Actividad de pensamiento crítico post-lectura" />
                <ParagraphBlock text={actividadPostLectura} />
              </>
            )}
          </>
        )}

        <Heading text="Apropiación del docente" />
        <SubHeading text="Qué cambió" />
        <ParagraphBlock text={apropiacion.detalleCambiado} />
        <SubHeading text="Por qué" />
        <ParagraphBlock text={apropiacion.justificacion} />
      </Page>
    </Document>
  );
}

export async function buildDossierPdf(
  dossier: DossierContent,
  answers: InterviewAnswers,
  apropiacion: Apropiacion,
  bibliografiaAncla: string[] | null,
  actividadPostLectura: string | null,
  minimal = false
): Promise<Buffer> {
  return renderToBuffer(
    <DossierDocument
      dossier={dossier}
      answers={answers}
      apropiacion={apropiacion}
      bibliografiaAncla={bibliografiaAncla}
      actividadPostLectura={actividadPostLectura}
      minimal={minimal}
    />
  );
}
