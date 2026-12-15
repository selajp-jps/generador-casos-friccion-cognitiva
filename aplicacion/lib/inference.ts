/**
 * Sugerencias heurísticas (sin llamar al modelo) para cuando el docente no especifica
 * conceptos/autores en el Bloque 2. Es una inferencia liviana, client-side, que el
 * docente tiene que revisar y confirmar antes de avanzar — nunca se usa sin mostrarla.
 */
const SUGERENCIAS_POR_CAMPO: Array<{ match: RegExp; sugerencia: string }> = [
  {
    match: /administraci[oó]n|gesti[oó]n|organizaci/i,
    sugerencia:
      "Taylor y la organización científica del trabajo, Simon y la racionalidad limitada, Toffler y el cambio organizacional acelerado",
  },
  {
    match: /sociolog/i,
    sugerencia:
      "Bourdieu y el capital cultural, Weber y la burocracia, Durkheim y la cohesión social",
  },
  {
    match: /pol[ií]tica/i,
    sugerencia:
      "O'Donnell y las democracias delegativas, Laclau y el populismo, Sartori y el pluralismo",
  },
  {
    match: /historia/i,
    sugerencia:
      "Halperín Donghi y la historia argentina contemporánea, Romero y las ideas políticas latinoamericanas",
  },
  {
    match: /educaci[oó]n|pedagog/i,
    sugerencia:
      "Freire y la educación bancaria vs. liberadora, Litwin y las tecnologías educativas",
  },
  {
    match: /derecho|jur[ií]dic/i,
    sugerencia:
      "Bidart Campos y el constitucionalismo social, Zaffaroni y el garantismo penal",
  },
];

export function suggestConceptos(campoDisciplinar: string): string | null {
  const found = SUGERENCIAS_POR_CAMPO.find((s) => s.match.test(campoDisciplinar));
  return found ? found.sugerencia : null;
}
