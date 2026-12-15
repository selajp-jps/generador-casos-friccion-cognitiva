/**
 * Los modelos gratuitos a veces dejan escapes de markdown sueltos en el texto
 * (ej. "\)" o "\." ) que no tienen sentido fuera de un bloque de código. Los
 * limpiamos antes de mandar el contenido a los generadores de docx/pdf.
 */
function sanitizeText(text: string): string {
  return text.replace(/\\([()[\].,;:!?'"])/g, "$1").trim();
}

export function deepSanitizeText<T>(value: T): T {
  if (typeof value === "string") {
    return sanitizeText(value) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((v) => deepSanitizeText(v)) as unknown as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = deepSanitizeText(v);
    }
    return out as T;
  }
  return value;
}
