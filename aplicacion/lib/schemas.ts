import { z } from "zod";

export const habilidadEnum = z.enum([
  "Analizar argumentos",
  "Juzgar credibilidad",
  "Manejar ambigüedad",
  "Evaluar suposiciones",
  "Reconocer falacias",
  "Preguntas de clarificación",
]);

export const InterviewAnswersSchema = z.object({
  // Bloque 1 — Contexto académico y audiencia
  asignatura: z.string().min(1),
  carrera: z.string().min(1),
  universidad: z.string().min(1),
  campoDisciplinar: z.string().min(1),
  nivel: z.string().min(1),
  perfilEstudiantes: z.string().min(1),

  // Bloque 2 — Objetivos pedagógicos y teóricos
  conceptosAutores: z.string().min(1),
  conceptosInferidos: z.boolean().default(false),
  habilidadesPriorizadas: z.array(habilidadEnum).min(1).max(3),

  // Bloque 3 — Naturaleza narrativa
  naturalezaNarrativa: z.enum([
    "hecho_real",
    "ficticio_verosimil",
    "contrafactico",
    "tension_conceptual",
  ]),
  alcanceGeografico: z.string().min(1),
  alcanceTemporal: z.string().min(1),

  // Bloque 4 — Tipo de fricción cognitiva
  dilemaParadoja: z.string().min(1),
  suposicionEnCrisis: z.string().min(1),

  // Bloque 5 — Formato, extensión y cierre
  extension: z.enum(["breve", "estandar", "extendido"]),
  registroTextual: z.enum([
    "lineal",
    "fragmentado",
    "epistolar",
    "dialogo_socratico",
    "otro",
  ]),
  registroOtro: z.string().optional(),
  recursosTipograficos: z
    .array(
      z.enum(["negritas", "cursivas", "preguntas_insertas", "notas_margen"])
    )
    .default([]),
  modalidadCierre: z.enum([
    "preguntas_negrita",
    "recuadro",
    "abrupto",
    "pausa_reflexiva",
  ]),

  // Bloque 6 — Andamiaje pedagógico
  incluirGuiaDebate: z.boolean(),
  incluirBibliografia: z.boolean(),
  incluirActividadPostLectura: z.boolean(),
});
export type InterviewAnswers = z.infer<typeof InterviewAnswersSchema>;

export const IdeaProposalSchema = z.object({
  numero: z.number().int().min(1).max(4),
  titulo: z.string().min(1),
  descripcion: z.string().min(1),
  conceptosEnTension: z.array(z.string()).min(1),
  habilidadesMovilizadas: z.array(z.string()).min(1),
  friccion: z.string().min(1),
  dilemaAbierto: z.string().min(1),
});
export type IdeaProposal = z.infer<typeof IdeaProposalSchema>;

export const IdeasResponseSchema = z.object({
  ideas: z.array(IdeaProposalSchema).length(4),
});
export type IdeasResponse = z.infer<typeof IdeasResponseSchema>;

export const CaseContentSchema = z.object({
  titulo: z.string().min(1),
  epigrafe: z.string().min(1),
  desarrollo: z.string().min(1),
  preguntasCierre: z.array(z.string()).min(1),
});
export type CaseContent = z.infer<typeof CaseContentSchema>;

export const DossierContentSchema = z.object({
  ideaBase: z.string().min(1),
  conceptosEnTension: z.array(z.string()).min(1),
  habilidadesMovilizadas: z.array(z.string()).min(1),
  friccion: z.string().min(1),
  dilemaAbierto: z.string().min(1),
  kitAula: z.array(z.string()).min(1),
});
export type DossierContent = z.infer<typeof DossierContentSchema>;

export const GuiaContentSchema = z.object({
  preguntaDisparadora: z.string().min(1),
  preguntas: z
    .array(
      z.object({
        pregunta: z.string().min(1),
        objetivo: z.string().min(1),
      })
    )
    .min(5)
    .max(6),
  preguntaCierre: z.string().min(1),
  notasDocente: z.string().min(1),
});
export type GuiaContent = z.infer<typeof GuiaContentSchema>;

export const CaseProductionSchema = z.object({
  caso: CaseContentSchema,
  dossier: DossierContentSchema,
  guia: GuiaContentSchema.nullable(),
  bibliografiaAncla: z.array(z.string()).nullable(),
  actividadPostLectura: z.string().nullable(),
});
export type CaseProduction = z.infer<typeof CaseProductionSchema>;

// Wrappers usados solo para pedirle al modelo la bibliografía o la actividad post-lectura
// como llamadas independientes (ver app/api/generate-case/route.ts): el modo JSON de
// DeepSeek exige un objeto en la raíz, no un array o string sueltos.
export const BibliografiaResultSchema = z.object({
  bibliografiaAncla: z.array(z.string()).min(1),
});
export type BibliografiaResult = z.infer<typeof BibliografiaResultSchema>;

export const ActividadResultSchema = z.object({
  actividadPostLectura: z.string().min(1),
});
export type ActividadResult = z.infer<typeof ActividadResultSchema>;

export const ApropiacionSchema = z.object({
  detalleCambiado: z.string().min(1),
  justificacion: z.string().min(1),
});
export type Apropiacion = z.infer<typeof ApropiacionSchema>;

export const PaqueteDocumentosSchema = z.enum(["A", "B", "C"]);
export type PaqueteDocumentos = z.infer<typeof PaqueteDocumentosSchema>;

export const FormatoExportSchema = z.enum(["docx", "pdf"]);
export type FormatoExport = z.infer<typeof FormatoExportSchema>;

export const GenerateCaseRequestSchema = z.object({
  answers: InterviewAnswersSchema,
  ideaElegida: IdeaProposalSchema,
  notaCombinacion: z.string().optional(),
});
export type GenerateCaseRequest = z.infer<typeof GenerateCaseRequestSchema>;

export const ExportRequestSchema = z.object({
  answers: InterviewAnswersSchema,
  produccion: CaseProductionSchema,
  apropiacion: ApropiacionSchema,
  paquete: PaqueteDocumentosSchema,
  formato: FormatoExportSchema,
});
export type ExportRequest = z.infer<typeof ExportRequestSchema>;
