import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/apiError";
import { callDeepSeekJSON } from "@/lib/deepseek";
import {
  buildActividadSystemPrompt,
  buildActividadUserPrompt,
  buildBibliografiaSystemPrompt,
  buildBibliografiaUserPrompt,
  buildCaseContentSystemPrompt,
  buildCaseContentUserPrompt,
  buildDossierSystemPrompt,
  buildDossierUserPrompt,
  buildGuiaSystemPrompt,
  buildGuiaUserPrompt,
} from "@/lib/prompts";
import {
  ActividadResultSchema,
  BibliografiaResultSchema,
  CaseContentSchema,
  CaseProductionSchema,
  DossierContentSchema,
  GenerateCaseRequestSchema,
  GuiaContentSchema,
} from "@/lib/schemas";
import { deepSanitizeText } from "@/lib/textClean";

export const maxDuration = 300;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { answers, ideaElegida, notaCombinacion } =
      GenerateCaseRequestSchema.parse(body);

    // El caso, el dossier, la guía, la bibliografía y la actividad post-lectura se piden
    // en llamadas independientes que corren en paralelo (en vez de una sola llamada que
    // produce las 5 piezas juntas): ese único pedido combinado es un output todavía más
    // grande que el de las 4 ideas y superaba sistemáticamente el límite de 60s de
    // Vercel. Las piezas que el docente no pidió (guía/bibliografía/actividad) ni
    // siquiera generan llamada.
    const [caso, dossier, guia, bibliografiaAncla, actividadPostLectura] = await Promise.all([
      callDeepSeekJSON(
        buildCaseContentSystemPrompt(),
        buildCaseContentUserPrompt(answers, ideaElegida, notaCombinacion),
        CaseContentSchema
      ),
      callDeepSeekJSON(
        buildDossierSystemPrompt(),
        buildDossierUserPrompt(answers, ideaElegida, notaCombinacion),
        DossierContentSchema
      ),
      answers.incluirGuiaDebate
        ? callDeepSeekJSON(
            buildGuiaSystemPrompt(),
            buildGuiaUserPrompt(answers, ideaElegida, notaCombinacion),
            GuiaContentSchema
          )
        : Promise.resolve(null),
      answers.incluirBibliografia
        ? callDeepSeekJSON(
            buildBibliografiaSystemPrompt(),
            buildBibliografiaUserPrompt(answers, ideaElegida),
            BibliografiaResultSchema
          ).then((r) => r.bibliografiaAncla)
        : Promise.resolve(null),
      answers.incluirActividadPostLectura
        ? callDeepSeekJSON(
            buildActividadSystemPrompt(),
            buildActividadUserPrompt(answers, ideaElegida),
            ActividadResultSchema
          ).then((r) => r.actividadPostLectura)
        : Promise.resolve(null),
    ]);

    const produccion = CaseProductionSchema.parse({
      caso,
      dossier,
      guia,
      bibliografiaAncla,
      actividadPostLectura,
    });

    return NextResponse.json({ ok: true, produccion: deepSanitizeText(produccion) });
  } catch (err) {
    return errorResponse(err);
  }
}
