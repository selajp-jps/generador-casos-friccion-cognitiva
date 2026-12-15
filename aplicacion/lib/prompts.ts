import type { IdeaProposal, InterviewAnswers } from "./schemas";
import {
  CASE_STRUCTURE_SPEC,
  DOSSIER_STRUCTURE_SPEC,
  GUIDE_STRUCTURE_SPEC,
  IDEAS_PHASE_SPEC,
  PHILOSOPHY_BLOCK,
  TERRITORIAL_BLOCK,
} from "./skillText";

const EXTENSION_LABELS: Record<InterviewAnswers["extension"], string> = {
  breve: "Breve (800–1200 palabras, ~2–3 carillas)",
  estandar: "Estándar (1200–1800 palabras, ~3–4.5 carillas)",
  extendido: "Extendido (1800–2500 palabras, ~4.5–6 carillas)",
};

const REGISTRO_LABELS: Record<InterviewAnswers["registroTextual"], string> = {
  lineal: "Relato lineal",
  fragmentado: "Fragmentado",
  epistolar: "Epistolar",
  dialogo_socratico: "Diálogo socrático",
  otro: "Otro",
};

const CIERRE_LABELS: Record<InterviewAnswers["modalidadCierre"], string> = {
  preguntas_negrita: "Preguntas en negrita",
  recuadro: "Recuadro destacado",
  abrupto: "Cierre abrupto",
  pausa_reflexiva: "Pausa reflexiva",
};

const NATURALEZA_LABELS: Record<InterviewAnswers["naturalezaNarrativa"], string> = {
  hecho_real: "Hecho real",
  ficticio_verosimil: "Caso ficticio verosímil",
  contrafactico: "Escenario contrafáctico",
  tension_conceptual: "Tensión conceptual",
};

const RECURSO_LABELS: Record<string, string> = {
  negritas: "Negritas estratégicas",
  cursivas: "Cursivas para ironía",
  preguntas_insertas: "Preguntas insertas",
  notas_margen: "Notas al margen",
};

export function formatAnswersForPrompt(answers: InterviewAnswers): string {
  const registro =
    answers.registroTextual === "otro" && answers.registroOtro
      ? `Otro: ${answers.registroOtro}`
      : REGISTRO_LABELS[answers.registroTextual];

  const recursos = answers.recursosTipograficos.length
    ? answers.recursosTipograficos.map((r) => RECURSO_LABELS[r] ?? r).join(", ")
    : "ninguno en particular";

  return `DATOS RECOGIDOS EN LA ENTREVISTA AL DOCENTE

Bloque 1 — Contexto académico y audiencia:
- Asignatura: ${answers.asignatura}
- Carrera: ${answers.carrera}
- Universidad: ${answers.universidad}
- Campo disciplinar: ${answers.campoDisciplinar}
- Nivel/año de los estudiantes: ${answers.nivel}
- Perfil sociocultural y saberes previos: ${answers.perfilEstudiantes}

Bloque 2 — Objetivos pedagógicos y teóricos:
- Conceptos/autores/marcos teóricos a poner en tensión: ${answers.conceptosAutores}${
    answers.conceptosInferidos ? " (inferidos a partir del campo disciplinar y confirmados por el docente)" : ""
  }
- Habilidades de pensamiento crítico priorizadas: ${answers.habilidadesPriorizadas.join(", ")}

Bloque 3 — Naturaleza narrativa:
- Naturaleza: ${NATURALEZA_LABELS[answers.naturalezaNarrativa]}
- Alcance geográfico: ${answers.alcanceGeografico}
- Alcance temporal: ${answers.alcanceTemporal}

Bloque 4 — Tipo de fricción cognitiva:
- Dilema/paradoja/pregunta incómoda buscada: ${answers.dilemaParadoja}
- Suposición de sentido común a poner en crisis: ${answers.suposicionEnCrisis}

Bloque 5 — Formato, extensión y cierre:
- Extensión: ${EXTENSION_LABELS[answers.extension]}
- Registro textual: ${registro}
- Recursos tipográficos preferidos: ${recursos}
- Modalidad de cierre: ${CIERRE_LABELS[answers.modalidadCierre]}

Bloque 6 — Andamiaje pedagógico solicitado:
- Guía de debate socrático: ${answers.incluirGuiaDebate ? "sí" : "no"}
- Bibliografía ancla: ${answers.incluirBibliografia ? "sí" : "no"}
- Actividad de pensamiento crítico post-lectura: ${answers.incluirActividadPostLectura ? "sí" : "no"}`;
}

const JSON_ONLY_INSTRUCTION = `Respondé ÚNICAMENTE con un objeto JSON válido que cumpla exactamente el schema indicado.
No incluyas texto antes ni después, no uses bloques de código markdown (\`\`\`), no agregues comentarios.
Todo el contenido narrativo y pedagógico va en español rioplatense, registro académico.`;

const IDEA_ANGLE_HINTS = [
  "Para esta idea, priorizá una tensión entre una persona y una estructura o procedimiento formal (jerarquía, norma, protocolo).",
  "Para esta idea, priorizá una decisión tomada bajo incertidumbre o con información incompleta.",
  "Para esta idea, priorizá un choque entre lógicas, culturas o intereses distintos dentro de la misma organización o comunidad.",
  "Para esta idea, priorizá una tensión entre el cambio (o la resistencia al cambio) y el paso del tiempo.",
];

// Cada idea se genera en una llamada independiente (en paralelo con las otras) para
// evitar que una sola llamada tenga que producir las 4 ideas completas de punta a
// punta, algo que en la práctica supera el límite de 60s de las funciones serverless
// de Vercel. Como cada llamada no ve las demás ideas, compensamos la falta de
// coordinación asignándole a cada número de idea un ángulo temático distinto
// (IDEA_ANGLE_HINTS) para maximizar la probabilidad de que las 4 resulten distintas
// entre sí, tal como pide IDEAS_PHASE_SPEC.
export function buildSingleIdeaSystemPrompt(): string {
  return [
    "Sos un diseñador experto de casos de enseñanza con fricción cognitiva para ciencias sociales universitarias, con anclaje en Argentina y América Latina.",
    PHILOSOPHY_BLOCK,
    TERRITORIAL_BLOCK,
    "Vas a generar UNA sola idea de caso (no las 4 juntas: las otras 3 se están generando en llamadas independientes y en paralelo). Los criterios de calidad de la especificación de abajo describen el conjunto completo de 4 propuestas; aplicá a tu idea individual los que correspondan a una idea sola, y prestá especial atención al criterio de diversidad: tu idea tiene que distinguirse claramente de otras variantes posibles del mismo tema, evitando el enfoque más obvio o genérico del campo disciplinar.",
    IDEAS_PHASE_SPEC,
    JSON_ONLY_INSTRUCTION,
    `Schema JSON esperado (una sola idea):
{
  "numero": <número de idea indicado>,
  "titulo": "string",
  "descripcion": "string (80-120 palabras)",
  "conceptosEnTension": ["string", "string"],
  "habilidadesMovilizadas": ["string", "string"],
  "friccion": "string (una oración)",
  "dilemaAbierto": "string (una oración)"
}`,
  ].join("\n\n");
}

export function buildSingleIdeaUserPrompt(
  answers: InterviewAnswers,
  numero: number,
  totalIdeas: number
): string {
  const hint = IDEA_ANGLE_HINTS[(numero - 1) % IDEA_ANGLE_HINTS.length];
  return `${formatAnswersForPrompt(answers)}

Generá la idea de caso número ${numero} de ${totalIdeas}, en el schema JSON indicado, con "numero": ${numero}.
${hint}`;
}

export function buildRegenerateIdeaSystemPrompt(): string {
  return [
    "Sos un diseñador experto de casos de enseñanza con fricción cognitiva para ciencias sociales universitarias, con anclaje en Argentina y América Latina.",
    PHILOSOPHY_BLOCK,
    TERRITORIAL_BLOCK,
    "Te va a llegar UNA idea de caso que no pasó un chequeo de calidad automático porque cae en un dilema binario, una situación obvia, o pierde el anclaje territorial. Reescribila por completo (no la retoques superficialmente) para que cumpla genuinamente los criterios de calidad, manteniendo el mismo campo disciplinar y los mismos conceptos de partida cuando sea posible, pero cambiando lo que haga falta de la narrativa para lograr ambigüedad real.",
    JSON_ONLY_INSTRUCTION,
    `Schema JSON esperado (una sola idea):
{
  "numero": <mismo número que la idea original>,
  "titulo": "string",
  "descripcion": "string (80-120 palabras)",
  "conceptosEnTension": ["string", "string"],
  "habilidadesMovilizadas": ["string", "string"],
  "friccion": "string (una oración)",
  "dilemaAbierto": "string (una oración)"
}`,
  ].join("\n\n");
}

export function buildRegenerateIdeaUserPrompt(
  answers: InterviewAnswers,
  idea: IdeaProposal,
  motivoRechazo: string
): string {
  return `${formatAnswersForPrompt(answers)}

IDEA RECHAZADA POR EL CHEQUEO DE CALIDAD:
${JSON.stringify(idea, null, 2)}

MOTIVO DEL RECHAZO: ${motivoRechazo}

Reescribí esta idea desde cero para que cumpla los criterios de calidad. Devolvé solo la idea nueva en el schema JSON indicado, con "numero": ${idea.numero}.`;
}

// Antes se pedía el caso completo (relato + dossier + guía + bibliografía + actividad)
// en una sola llamada: es un output todavía más grande que el de las 4 ideas juntas, y
// superaba el límite de 60s de Vercel igual que le pasaba a /api/generate-ideas. Se
// partió en piezas independientes que corren en paralelo (ver
// app/api/generate-case/route.ts), cada una con su propio prompt. Todas reciben el mismo
// contexto (respuestas del docente + idea elegida), así que ninguna pierde información
// relevante por no ver el output de las demás: la idea elegida ya trae el título, la
// descripción, los conceptos en tensión, la fricción y el dilema, que es lo que
// dossier/guía/bibliografía/actividad necesitan como insumo (no el texto literal del
// relato, que además ya está bloque por bloque en la especificación pedagógica).

function ideaContextBlock(
  answers: InterviewAnswers,
  ideaElegida: IdeaProposal,
  notaCombinacion?: string
): string {
  return `${formatAnswersForPrompt(answers)}

IDEA DE CASO ELEGIDA POR EL DOCENTE:
${JSON.stringify(ideaElegida, null, 2)}
${notaCombinacion ? `\nNOTA DEL DOCENTE SOBRE CÓMO COMBINAR O AJUSTAR LA IDEA:\n${notaCombinacion}\n` : ""}`;
}

export function buildCaseContentSystemPrompt(): string {
  return [
    "Sos un diseñador experto de casos de enseñanza con fricción cognitiva para ciencias sociales universitarias, con anclaje en Argentina y América Latina. Ahora vas a escribir el relato del caso a partir de una idea ya elegida por el docente.",
    PHILOSOPHY_BLOCK,
    TERRITORIAL_BLOCK,
    CASE_STRUCTURE_SPEC,
    JSON_ONLY_INSTRUCTION,
    `Schema JSON esperado:
{
  "titulo": "string",
  "epigrafe": "string (ambientación: lugar y contexto)",
  "desarrollo": "string (el relato completo, con la extensión y el registro pedidos; usá marcado simple tipo markdown para negritas/cursivas si el docente las pidió como recurso tipográfico)",
  "preguntasCierre": ["string", "..."]
}`,
  ].join("\n\n");
}

export function buildCaseContentUserPrompt(
  answers: InterviewAnswers,
  ideaElegida: IdeaProposal,
  notaCombinacion?: string
): string {
  return `${ideaContextBlock(answers, ideaElegida, notaCombinacion)}

Escribí el relato completo del caso según el schema JSON indicado, respetando la extensión, el registro, los recursos tipográficos y la modalidad de cierre del Bloque 5.`;
}

export function buildDossierSystemPrompt(): string {
  return [
    "Sos un diseñador experto de casos de enseñanza con fricción cognitiva para ciencias sociales universitarias, con anclaje en Argentina y América Latina. Ahora vas a redactar el dossier pedagógico (de uso exclusivo docente) de una idea de caso ya elegida.",
    DOSSIER_STRUCTURE_SPEC,
    JSON_ONLY_INSTRUCTION,
    `Schema JSON esperado:
{
  "ideaBase": "string (párrafo de síntesis)",
  "conceptosEnTension": ["string", "..."],
  "habilidadesMovilizadas": ["string", "..."],
  "friccion": "string",
  "dilemaAbierto": "string",
  "kitAula": ["string (sugerencia breve)", "..."]
}`,
  ].join("\n\n");
}

export function buildDossierUserPrompt(
  answers: InterviewAnswers,
  ideaElegida: IdeaProposal,
  notaCombinacion?: string
): string {
  return `${ideaContextBlock(answers, ideaElegida, notaCombinacion)}

Redactá el dossier pedagógico según el schema JSON indicado.`;
}

export function buildGuiaSystemPrompt(): string {
  return [
    "Sos un diseñador experto de casos de enseñanza con fricción cognitiva para ciencias sociales universitarias, con anclaje en Argentina y América Latina. Ahora vas a redactar la guía de debate socrático (de uso exclusivo docente) de una idea de caso ya elegida.",
    GUIDE_STRUCTURE_SPEC,
    JSON_ONLY_INSTRUCTION,
    `Schema JSON esperado:
{
  "preguntaDisparadora": "string",
  "preguntas": [{ "pregunta": "string", "objetivo": "string" }, ... entre 5 y 6 elementos],
  "preguntaCierre": "string",
  "notasDocente": "string"
}`,
  ].join("\n\n");
}

export function buildGuiaUserPrompt(
  answers: InterviewAnswers,
  ideaElegida: IdeaProposal,
  notaCombinacion?: string
): string {
  return `${ideaContextBlock(answers, ideaElegida, notaCombinacion)}

Redactá la guía de debate socrático según el schema JSON indicado.`;
}

export function buildBibliografiaSystemPrompt(): string {
  return [
    "Sos un diseñador experto de casos de enseñanza con fricción cognitiva para ciencias sociales universitarias, con anclaje en Argentina y América Latina. Ahora vas a proponer una bibliografía ancla (de uso exclusivo docente) para una idea de caso ya elegida.",
    "Proponé entre 3 y 5 referencias bibliográficas (autores, textos clásicos o contemporáneos, reales y verificables cuando sea posible) directamente relacionadas con los conceptos en tensión de la idea, pensadas como lecturas de anclaje teórico para que el docente prepare la clase — no para dárselas a los estudiantes. Cada referencia en formato breve (autor, año, título).",
    JSON_ONLY_INSTRUCTION,
    `Schema JSON esperado:
{
  "bibliografiaAncla": ["referencia bibliográfica", "..."]
}`,
  ].join("\n\n");
}

export function buildBibliografiaUserPrompt(
  answers: InterviewAnswers,
  ideaElegida: IdeaProposal
): string {
  return `${ideaContextBlock(answers, ideaElegida)}

Proponé la bibliografía ancla según el schema JSON indicado.`;
}

export function buildActividadSystemPrompt(): string {
  return [
    "Sos un diseñador experto de casos de enseñanza con fricción cognitiva para ciencias sociales universitarias, con anclaje en Argentina y América Latina. Ahora vas a proponer una actividad de pensamiento crítico post-lectura para una idea de caso ya elegida.",
    "Proponé una actividad breve (un párrafo) que los estudiantes puedan realizar después de leer el caso, vinculada a las habilidades de pensamiento crítico priorizadas por el docente y a la fricción/dilema de la idea. No debe resolver el dilema ni ofrecer una respuesta correcta.",
    JSON_ONLY_INSTRUCTION,
    `Schema JSON esperado:
{
  "actividadPostLectura": "string"
}`,
  ].join("\n\n");
}

export function buildActividadUserPrompt(
  answers: InterviewAnswers,
  ideaElegida: IdeaProposal
): string {
  return `${ideaContextBlock(answers, ideaElegida)}

Proponé la actividad post-lectura según el schema JSON indicado.`;
}
