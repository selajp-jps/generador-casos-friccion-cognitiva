import { AlignmentType, HeadingLevel, Paragraph, TextRun } from "docx";

export const DOCENTE_BADGE_TEXT = "USO EXCLUSIVO DOCENTE";
const BORGONA = "8D001A";
const MUTED = "6B5F56";

/** Parsea **negrita** y *cursiva* simples (sin anidar) en runs de docx. */
function parseInlineMarkdown(text: string): TextRun[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean);
  return tokens.map((tok) => {
    if (tok.startsWith("**") && tok.endsWith("**")) {
      return new TextRun({ text: tok.slice(2, -2), bold: true });
    }
    if (tok.startsWith("*") && tok.endsWith("*")) {
      return new TextRun({ text: tok.slice(1, -1), italics: true });
    }
    return new TextRun({ text: tok });
  });
}

/** Convierte texto con párrafos separados por saltos de línea en Paragraph[] de docx. */
export function markdownToParagraphs(text: string): Paragraph[] {
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map(
      (p) =>
        new Paragraph({
          children: parseInlineMarkdown(p.replace(/\n/g, " ")),
          spacing: { after: 200 },
        })
    );
}

export function titleParagraph(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.TITLE,
    alignment: AlignmentType.LEFT,
    spacing: { after: 240 },
    children: [new TextRun({ text, color: BORGONA, bold: true })],
  });
}

export function headingParagraph(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 300, after: 160 },
    children: [new TextRun({ text, color: BORGONA, bold: true })],
  });
}

export function subheadingParagraph(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 120 },
    children: [new TextRun({ text, bold: true })],
  });
}

export function metaParagraph(label: string, value: string): Paragraph {
  return new Paragraph({
    spacing: { after: 80 },
    children: [
      new TextRun({ text: `${label}: `, bold: true }),
      new TextRun({ text: value, color: MUTED }),
    ],
  });
}

export function docenteBadgeParagraph(): Paragraph {
  return new Paragraph({
    spacing: { after: 280 },
    children: [
      new TextRun({
        text: DOCENTE_BADGE_TEXT,
        bold: true,
        color: "FFFFFF",
        highlight: "darkRed",
      }),
    ],
  });
}

export function bulletParagraph(text: string): Paragraph {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 100 },
    children: parseInlineMarkdown(text),
  });
}

export function plainParagraph(text: string): Paragraph {
  return new Paragraph({
    spacing: { after: 160 },
    children: parseInlineMarkdown(text),
  });
}
