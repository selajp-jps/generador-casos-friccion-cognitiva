import type { z } from "zod";

const DEEPSEEK_URL = "https://api.deepseek.com/chat/completions";
const DEFAULT_MODEL = "deepseek-v4-flash";

export type DeepSeekErrorKind =
  | "config"
  | "rate_limit"
  | "auth"
  | "insufficient_balance"
  | "network"
  | "invalid_response"
  | "unknown";

export class DeepSeekError extends Error {
  kind: DeepSeekErrorKind;
  constructor(kind: DeepSeekErrorKind, message: string) {
    super(message);
    this.kind = kind;
    this.name = "DeepSeekError";
  }
}

function getModel(): string {
  return process.env.DEEPSEEK_MODEL?.trim() || DEFAULT_MODEL;
}

function getApiKey(): string {
  const key = process.env.DEEPSEEK_API_KEY;
  if (!key) {
    throw new DeepSeekError(
      "config",
      "Falta la variable de entorno DEEPSEEK_API_KEY."
    );
  }
  return key;
}

/** Extrae el primer objeto JSON válido de un texto que puede traer fences de markdown u otro ruido. */
function extractJson(raw: string): unknown {
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    // sigue
  }

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) {
    try {
      return JSON.parse(fenced[1].trim());
    } catch {
      // sigue
    }
  }

  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end > start) {
    try {
      return JSON.parse(trimmed.slice(start, end + 1));
    } catch {
      // sigue
    }
  }

  throw new DeepSeekError(
    "invalid_response",
    "El modelo no devolvió un JSON válido."
  );
}

async function chatCompletion(
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  const apiKey = getApiKey();
  const model = getModel();

  let res: Response;
  try {
    res = await fetch(DEEPSEEK_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.9,
        response_format: { type: "json_object" },
      }),
    });
  } catch {
    throw new DeepSeekError(
      "network",
      "No se pudo conectar con la API de DeepSeek. Revisá tu conexión e intentá de nuevo."
    );
  }

  if (res.status === 401) {
    throw new DeepSeekError(
      "auth",
      "DeepSeek rechazó la API key. Verificá DEEPSEEK_API_KEY."
    );
  }
  if (res.status === 402) {
    throw new DeepSeekError(
      "insufficient_balance",
      "La cuenta de DeepSeek se quedó sin saldo. Cargá crédito en platform.deepseek.com."
    );
  }
  if (res.status === 429) {
    throw new DeepSeekError(
      "rate_limit",
      "Se alcanzó el límite de la API de DeepSeek. Probá de nuevo en unos minutos."
    );
  }
  if (!res.ok) {
    const bodyText = await res.text().catch(() => "");
    throw new DeepSeekError(
      "unknown",
      `La API de DeepSeek devolvió un error (${res.status}). ${bodyText.slice(0, 300)}`
    );
  }

  const data = await res.json();
  const content: string | undefined = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new DeepSeekError(
      "invalid_response",
      "La respuesta del modelo llegó vacía."
    );
  }
  return content;
}

/**
 * Llama al modelo pidiendo una respuesta JSON que valide contra `schema`.
 * Si el JSON viene roto o no pasa la validación, reintenta una vez con un
 * mensaje adicional pidiendo que corrija el formato.
 */
export async function callDeepSeekJSON<T>(
  systemPrompt: string,
  userPrompt: string,
  schema: z.ZodType<T>
): Promise<T> {
  const attempt = async (extraInstruction?: string): Promise<T> => {
    const finalUserPrompt = extraInstruction
      ? `${userPrompt}\n\n${extraInstruction}`
      : userPrompt;
    const raw = await chatCompletion(systemPrompt, finalUserPrompt);
    const parsed = extractJson(raw);
    const result = schema.safeParse(parsed);
    if (!result.success) {
      throw new DeepSeekError(
        "invalid_response",
        `La respuesta del modelo no cumplió el formato esperado: ${result.error.message}`
      );
    }
    return result.data;
  };

  try {
    return await attempt();
  } catch (err) {
    if (err instanceof DeepSeekError && err.kind === "invalid_response") {
      return attempt(
        "IMPORTANTE: tu respuesta anterior no cumplió el formato JSON pedido. Respondé de nuevo, ÚNICAMENTE con el objeto JSON válido, sin texto adicional ni bloques de código."
      );
    }
    throw err;
  }
}

export function currentModelName(): string {
  return getModel();
}
