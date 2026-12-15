import { Document, Packer, Paragraph } from "docx";
import type { Apropiacion, DossierContent, InterviewAnswers } from "@/lib/schemas";
import {
  bulletParagraph,
  docenteBadgeParagraph,
  headingParagraph,
  metaParagraph,
  plainParagraph,
  subheadingParagraph,
  titleParagraph,
} from "./shared";

const EXTENSION_LABELS: Record<InterviewAnswers["extension"], string> = {
  breve: "Breve (800–1200 palabras)",
  estandar: "Estándar (1200–1800 palabras)",
  extendido: "Extendido (1800–2500 palabras)",
};

export async function buildDossierDocx(
  dossier: DossierContent,
  answers: InterviewAnswers,
  apropiacion: Apropiacion,
  bibliografiaAncla: string[] | null,
  actividadPostLectura: string | null,
  minimal = false
): Promise<Buffer> {
  const children: Paragraph[] = [
    docenteBadgeParagraph(),
    titleParagraph(`Dossier docente — ${answers.asignatura}`),
    metaParagraph("Asignatura", answers.asignatura),
    metaParagraph("Campo disciplinar", answers.campoDisciplinar),
    metaParagraph("Nivel", answers.nivel),
    metaParagraph("Universidad", answers.universidad),
    metaParagraph("Extensión", EXTENSION_LABELS[answers.extension]),
  ];

  if (minimal) {
    children.push(
      plainParagraph(
        "El docente eligió descargar solo el caso para estudiantes. Esta ficha mínima existe únicamente para conservar la nota de apropiación del ejercicio."
      )
    );
  } else {
    children.push(
      headingParagraph("Idea base"),
      plainParagraph(dossier.ideaBase),

      headingParagraph("Andamiaje pedagógico"),
      subheadingParagraph("Conceptos en tensión"),
      ...dossier.conceptosEnTension.map(bulletParagraph),
      subheadingParagraph("Habilidades de pensamiento crítico movilizadas"),
      ...dossier.habilidadesMovilizadas.map(bulletParagraph),
      subheadingParagraph("Fricción cognitiva"),
      plainParagraph(dossier.friccion),
      subheadingParagraph("Dilema abierto"),
      plainParagraph(dossier.dilemaAbierto),
      subheadingParagraph("Kit de aula"),
      ...dossier.kitAula.map(bulletParagraph)
    );

    if (bibliografiaAncla && bibliografiaAncla.length > 0) {
      children.push(headingParagraph("Bibliografía ancla"));
      children.push(...bibliografiaAncla.map(bulletParagraph));
    }

    if (actividadPostLectura) {
      children.push(headingParagraph("Actividad de pensamiento crítico post-lectura"));
      children.push(plainParagraph(actividadPostLectura));
    }
  }

  children.push(headingParagraph("Apropiación del docente"));
  children.push(subheadingParagraph("Qué cambió"));
  children.push(plainParagraph(apropiacion.detalleCambiado));
  children.push(subheadingParagraph("Por qué"));
  children.push(plainParagraph(apropiacion.justificacion));

  const doc = new Document({ sections: [{ children }] });
  return Packer.toBuffer(doc);
}
