import JSZip from "jszip";
import { NextResponse } from "next/server";
import { buildCaseDocx } from "@/lib/docx/buildCaseDocx";
import { buildDossierDocx } from "@/lib/docx/buildDossierDocx";
import { buildGuideDocx } from "@/lib/docx/buildGuideDocx";
import { buildCasePdf } from "@/lib/pdf/CaseDocument";
import { buildDossierPdf } from "@/lib/pdf/DossierDocument";
import { buildGuidePdf } from "@/lib/pdf/GuideDocument";
import { errorResponse } from "@/lib/apiError";
import { ExportRequestSchema } from "@/lib/schemas";

function slugify(text: string): string {
  return (
    text
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 60) || "caso"
  );
}

const CONTENT_TYPES = {
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pdf: "application/pdf",
  zip: "application/zip",
} as const;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { answers, produccion, apropiacion, paquete, formato } =
      ExportRequestSchema.parse(body);

    const base = slugify(produccion.caso.titulo || answers.asignatura);
    const ext = formato;

    const files: { name: string; buffer: Buffer }[] = [];

    if (formato === "docx") {
      files.push({
        name: `${base}-caso.docx`,
        buffer: await buildCaseDocx(produccion.caso, answers),
      });
    } else {
      files.push({
        name: `${base}-caso.pdf`,
        buffer: await buildCasePdf(produccion.caso, answers),
      });
    }

    if (paquete === "A") {
      // Igual generamos una ficha mínima para no perder la nota de apropiación del
      // docente (ver nota en el plan de construcción).
      const minimal = true;
      files.push(
        formato === "docx"
          ? {
              name: `${base}-dossier-minimo.docx`,
              buffer: await buildDossierDocx(
                produccion.dossier,
                answers,
                apropiacion,
                null,
                null,
                minimal
              ),
            }
          : {
              name: `${base}-dossier-minimo.pdf`,
              buffer: await buildDossierPdf(
                produccion.dossier,
                answers,
                apropiacion,
                null,
                null,
                minimal
              ),
            }
      );
    }

    if (paquete === "B" || paquete === "C") {
      files.push(
        formato === "docx"
          ? {
              name: `${base}-dossier-docente.docx`,
              buffer: await buildDossierDocx(
                produccion.dossier,
                answers,
                apropiacion,
                produccion.bibliografiaAncla,
                produccion.actividadPostLectura
              ),
            }
          : {
              name: `${base}-dossier-docente.pdf`,
              buffer: await buildDossierPdf(
                produccion.dossier,
                answers,
                apropiacion,
                produccion.bibliografiaAncla,
                produccion.actividadPostLectura
              ),
            }
      );
    }

    if (paquete === "C" && produccion.guia) {
      files.push(
        formato === "docx"
          ? {
              name: `${base}-guia-debate.docx`,
              buffer: await buildGuideDocx(produccion.guia, answers),
            }
          : {
              name: `${base}-guia-debate.pdf`,
              buffer: await buildGuidePdf(produccion.guia, answers),
            }
      );
    }

    if (files.length === 1) {
      const file = files[0];
      return new NextResponse(new Uint8Array(file.buffer), {
        headers: {
          "Content-Type": CONTENT_TYPES[ext],
          "Content-Disposition": `attachment; filename="${file.name}"`,
        },
      });
    }

    const zip = new JSZip();
    for (const file of files) {
      zip.file(file.name, file.buffer);
    }
    const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });

    return new NextResponse(new Uint8Array(zipBuffer), {
      headers: {
        "Content-Type": CONTENT_TYPES.zip,
        "Content-Disposition": `attachment; filename="${base}-caso-completo.zip"`,
      },
    });
  } catch (err) {
    return errorResponse(err);
  }
}
