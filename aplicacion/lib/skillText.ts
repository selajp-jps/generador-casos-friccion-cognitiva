/**
 * Fragmentos verbatim de la skill pedagógica "casos-cs" (ver CLAUDE.md, sección 2).
 * No resumir ni reinterpretar estos textos: se inyectan tal cual en los prompts
 * que se mandan al modelo, en cada fase que corresponda.
 */

export const PHILOSOPHY_BLOCK = `FILOSOFÍA (NO NEGOCIABLE — aplicar en todo momento):
- El caso NO cierra temas: los abre.
- NO confirma suposiciones: las incomoda.
- NO ofrece respuestas pulidas: expone ambigüedades.
- Evitar lo obvio: nunca generar situaciones predecibles, dilemas binarios (bueno/malo) ni moralejas claras.
- La ambigüedad deliberada y las zonas grises son el motor de la reflexión.
- Tono: ensayo reflexivo. Nunca manual ni clase magistral.
- Anclaje territorial: siempre Argentina o América Latina, con referencias concretas (ciudades, regiones, organizaciones verosímiles, contexto socioeconómico local).`;

export const TERRITORIAL_BLOCK = `ANCLAJE TERRITORIAL (chequeo obligatorio antes de escribir):
El default de la mayoría de los modelos de IA es ambientar en EE.UU. o en un "no lugar" genérico.
Está prohibido. Antes de narrar, definí explícitamente: ¿en qué ciudad o región de Argentina o
América Latina transcurre esto? ¿Qué organización, institución o barrio concreto y verosímil está
involucrado? ¿Qué rasgos del contexto socioeconómico local son relevantes para la tensión del caso?
Si no hay una razón pedagógica explícita para ambientar en otro país, usá Argentina por defecto.
Evitá nombres, instituciones o marcas de EE.UU. o genéricas ("Acme Corp", "una empresa X").`;

export const IDEAS_PHASE_SPEC = `Generá exactamente 4 propuestas de caso con esta estructura, una por una:

IDEA [N] — [TÍTULO TENTATIVO]
(Título que insinúa la paradoja sin revelarla)

Descripción: [80–120 palabras: micro-caso, dilema, anclaje territorial, tono]
Conceptos en tensión: [2–4 ítems]
Habilidades movilizadas: [2–3 de: Analizar argumentos / Juzgar credibilidad / Manejar ambigüedad / Evaluar suposiciones / Reconocer falacias / Preguntas de clarificación]
Fricción: [suposición en crisis en una oración]
Dilema abierto: [una oración]

Criterios de calidad para las 4 ideas (obligatorio cumplir los 5 en cada una):
- Generan fricción cognitiva real (no descarga cognitiva)
- Anclaje territorial explícito (Argentina o América Latina, concreto y verosímil)
- Diversas en narrativa y enfoque entre sí (las 4 tienen que ser claramente distintas)
- Sin situaciones obvias ni dilemas binarios (nunca "bueno vs. malo", "correcto vs. incorrecto")
- Ninguna tiene "respuesta correcta" evidente`;

export const CASE_STRUCTURE_SPEC = `Estructura del caso escrito:
1. Título — evocador, sin revelar la paradoja
2. Epígrafe o ambientación — lugar y contexto (organización, ciudad, período)
3. Desarrollo narrativo — relato con los recursos tipográficos definidos por el docente
4. Preguntas de cierre — según la modalidad de cierre elegida por el docente
5. Sin conclusión explícita — el caso termina en apertura, no en cierre`;

export const DOSSIER_STRUCTURE_SPEC = `Estructura del dossier pedagógico (documento de USO EXCLUSIVO DOCENTE, nunca mezclar con
el material para estudiantes):
Encabezado: asignatura / campo / nivel / universidad / extensión / registro
- Idea base (párrafo de síntesis)
- Andamiaje pedagógico: conceptos en tensión, habilidades de pensamiento crítico movilizadas,
  fricción cognitiva, dilema abierto, preguntas de cierre, kit de aula (2-3 sugerencias breves de
  cómo abrir la discusión en clase)
- Parámetros de producción: extensión, registro, tipografía, cierre`;

export const GUIDE_STRUCTURE_SPEC = `Estructura de la guía de debate socrático (documento de USO EXCLUSIVO DOCENTE, nunca mezclar
con el material para estudiantes):
- Pregunta disparadora de apertura
- Secuencia de 5–6 preguntas con objetivo pedagógico explícito por cada una
- Pregunta de cierre "para llevar"
- Notas para el docente (cómo manejar consensos prematuros, cómo reabrir el debate)`;

export const CRITICAL_THINKING_SKILLS = [
  "Analizar argumentos",
  "Juzgar credibilidad",
  "Manejar ambigüedad",
  "Evaluar suposiciones",
  "Reconocer falacias",
  "Preguntas de clarificación",
] as const;

export const EXTENSION_OPTIONS = [
  { value: "breve", label: "Breve (800–1200 palabras, ~2–3 carillas)" },
  { value: "estandar", label: "Estándar (1200–1800 palabras, ~3–4.5 carillas)" },
  { value: "extendido", label: "Extendido (1800–2500 palabras, ~4.5–6 carillas)" },
] as const;

export const REGISTRO_OPTIONS = [
  { value: "lineal", label: "Relato lineal" },
  { value: "fragmentado", label: "Fragmentado" },
  { value: "epistolar", label: "Epistolar" },
  { value: "dialogo_socratico", label: "Diálogo socrático" },
  { value: "otro", label: "Otro (especificar)" },
] as const;

export const RECURSOS_TIPOGRAFICOS_OPTIONS = [
  { value: "negritas", label: "Negritas estratégicas" },
  { value: "cursivas", label: "Cursivas para ironía" },
  { value: "preguntas_insertas", label: "Preguntas insertas" },
  { value: "notas_margen", label: "Notas al margen" },
] as const;

export const CIERRE_OPTIONS = [
  { value: "preguntas_negrita", label: "Preguntas en negrita" },
  { value: "recuadro", label: "Recuadro destacado" },
  { value: "abrupto", label: "Cierre abrupto" },
  { value: "pausa_reflexiva", label: "Pausa reflexiva" },
] as const;

export const NATURALEZA_NARRATIVA_OPTIONS = [
  { value: "hecho_real", label: "Hecho real" },
  { value: "ficticio_verosimil", label: "Caso ficticio verosímil" },
  { value: "contrafactico", label: "Escenario contrafáctico" },
  { value: "tension_conceptual", label: "Tensión conceptual" },
] as const;
