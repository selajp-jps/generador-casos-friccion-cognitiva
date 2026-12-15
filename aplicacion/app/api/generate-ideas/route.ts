import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/apiError";
import { callDeepSeekJSON } from "@/lib/deepseek";
import {
  buildSingleIdeaSystemPrompt,
  buildSingleIdeaUserPrompt,
  buildRegenerateIdeaSystemPrompt,
  buildRegenerateIdeaUserPrompt,
} from "@/lib/prompts";
import { checkIdeaQuality, describeRejectionReasons } from "@/lib/qualityCheck";
import {
  IdeaProposalSchema,
  InterviewAnswersSchema,
  type IdeaProposal,
} from "@/lib/schemas";
import { deepSanitizeText } from "@/lib/textClean";

const MAX_RETRIES_PER_IDEA = 2;
const NUM_IDEAS = 4;

export const maxDuration = 300;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const answers = InterviewAnswersSchema.parse(body.answers);

    // Cada una de las 4 ideas se genera (y, si hace falta, se regenera) en su propia
    // llamada a DeepSeek, y las 4 corren en paralelo. Antes se pedían las 4 ideas
    // completas en una sola llamada: ese único pedido de salida grande superaba
    // sistemáticamente el límite de 60s de las funciones serverless de Vercel, incluso
    // llamando a la API nativa de DeepSeek. Pedir una idea corta por llamada, en
    // paralelo, mantiene el tiempo total cerca de la latencia de una sola llamada chica
    // en vez de sumar el costo de generar las 4 de punta a punta.
    const finalIdeas: IdeaProposal[] = await Promise.all(
      Array.from({ length: NUM_IDEAS }, (_, i) => i + 1).map(async (numero) => {
        let current = await callDeepSeekJSON(
          buildSingleIdeaSystemPrompt(),
          buildSingleIdeaUserPrompt(answers, numero, NUM_IDEAS),
          IdeaProposalSchema
        );
        for (let attempt = 0; attempt < MAX_RETRIES_PER_IDEA; attempt++) {
          const check = checkIdeaQuality(current);
          if (check.ok) break;
          try {
            current = await callDeepSeekJSON(
              buildRegenerateIdeaSystemPrompt(),
              buildRegenerateIdeaUserPrompt(answers, current, describeRejectionReasons(check)),
              IdeaProposalSchema
            );
          } catch {
            // Si la regeneración falla, seguimos con la versión que teníamos.
            break;
          }
        }
        return current;
      })
    );

    return NextResponse.json({ ok: true, ideas: deepSanitizeText(finalIdeas) });
  } catch (err) {
    return errorResponse(err);
  }
}
