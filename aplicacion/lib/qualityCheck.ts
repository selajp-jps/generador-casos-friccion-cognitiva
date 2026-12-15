import type { IdeaProposal } from "./schemas";

/**
 * Auto-chequeo de calidad por reglas (requisito 3.1/3.3 de CLAUDE.md), previo a mostrarle
 * las 4 ideas al docente. Es una heurística barata pensada para atrapar los fallos más
 * comunes de estos modelos: dilemas binarios, moralejas resueltas y pérdida del
 * anclaje territorial. No reemplaza el criterio humano, pero evita mostrar ideas
 * claramente rotas y dispara una regeneración puntual (no de las 4).
 */

const BINARY_PATTERNS: RegExp[] = [
  /bueno\s+o\s+malo/i,
  /malo\s+o\s+bueno/i,
  /correcto\s+o\s+incorrecto/i,
  /incorrecto\s+o\s+correcto/i,
  /est[aá]\s+bien\s+o\s+est[aá]\s+mal/i,
  /blanco\s+o\s+negro/i,
  /s[ií]\s+o\s+no\b/i,
  /\bacierta\s+o\s+se\s+equivoca\b/i,
];

const RESOLVED_VERDICT_PATTERNS: RegExp[] = [
  /\bla\s+respuesta\s+es\b/i,
  /\blo\s+correcto\s+es\b/i,
  /\bclaramente\s+(deber[ií]a|es\s+correcto|est[aá]\s+mal|est[aá]\s+bien)/i,
  /\bsin\s+duda\s+(deber[ií]a|es|fue)\b/i,
  /\bqueda\s+claro\s+que\b/i,
  /\bmoraleja\b/i,
];

const GENERIC_NONPLACE_PATTERNS: RegExp[] = [
  /\bacme\s+corp/i,
  /\bempresa\s+x\b/i,
  /\bcompa[ñn][ií]a\s+x\b/i,
  /\borganizaci[oó]n\s+x\b/i,
  /\buna\s+ciudad\s+cualquiera\b/i,
];

const US_MARKERS: RegExp[] = [
  /\bestados\s+unidos\b/i,
  /\bnueva\s+york\b/i,
  /\bsilicon\s+valley\b/i,
  /\bwall\s+street\b/i,
  /\bcalifornia\b/i,
  /\btexas\b/i,
  /\bwashington\s*dc\b/i,
  /\busa\b/,
];

const LATAM_MARKERS: RegExp[] = [
  /argentin/i,
  /\bbuenos\s+aires\b/i,
  /\blujan\b/i,
  /\bluj[aá]n\b/i,
  /\bc[oó]rdoba\b/i,
  /\brosario\b/i,
  /\bmendoza\b/i,
  /\bam[eé]rica\s+latina\b/i,
  /latinoamerica/i,
  /\bchile\b/i,
  /\buruguay\b/i,
  /\bbrasil\b/i,
  /\bm[eé]xico\b/i,
  /\bcolombia\b/i,
  /\bper[uú]\b/i,
  /\bbolivia\b/i,
  /\bparaguay\b/i,
];

export interface QualityCheckResult {
  ok: boolean;
  reasons: string[];
}

function textFields(idea: IdeaProposal): string {
  return [
    idea.titulo,
    idea.descripcion,
    idea.friccion,
    idea.dilemaAbierto,
    idea.conceptosEnTension.join(" "),
  ].join(" \n ");
}

export function checkIdeaQuality(idea: IdeaProposal): QualityCheckResult {
  const reasons: string[] = [];
  const text = textFields(idea);

  for (const pattern of BINARY_PATTERNS) {
    if (pattern.test(text)) {
      reasons.push("Formulación de dilema binario (bueno/malo, sí/no).");
      break;
    }
  }

  for (const pattern of RESOLVED_VERDICT_PATTERNS) {
    if (pattern.test(text)) {
      reasons.push("El texto resuelve la ambigüedad en vez de sostenerla (moraleja o veredicto explícito).");
      break;
    }
  }

  for (const pattern of GENERIC_NONPLACE_PATTERNS) {
    if (pattern.test(text)) {
      reasons.push("Usa una organización o lugar genérico en vez de uno verosímil.");
      break;
    }
  }

  const hasUsMarker = US_MARKERS.some((p) => p.test(text));
  const hasLatamMarker = LATAM_MARKERS.some((p) => p.test(text));
  if (hasUsMarker && !hasLatamMarker) {
    reasons.push("Pierde el anclaje territorial en Argentina/América Latina (aparecen referencias a EE.UU.).");
  } else if (!hasUsMarker && !hasLatamMarker) {
    reasons.push("No se detecta ningún anclaje territorial concreto (ni ciudad, ni país, ni región).");
  }

  return { ok: reasons.length === 0, reasons };
}

export function describeRejectionReasons(result: QualityCheckResult): string {
  return result.reasons.join(" ");
}
