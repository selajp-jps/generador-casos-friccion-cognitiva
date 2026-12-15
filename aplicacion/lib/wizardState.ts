"use client";

import { useEffect, useState } from "react";
import type {
  Apropiacion,
  CaseProduction,
  FormatoExport,
  IdeaProposal,
  InterviewAnswers,
  PaqueteDocumentos,
} from "./schemas";

const STORAGE_KEY = "gen-casos-wizard-state-v1";

export type BlockNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type WizardPhase =
  | { kind: "block"; n: BlockNumber }
  | { kind: "ideas-loading" }
  | { kind: "ideas-select" }
  | { kind: "doc-choice" }
  | { kind: "apropiacion" }
  | { kind: "producing" }
  | { kind: "exporting" }
  | { kind: "download" }
  | { kind: "error"; message: string; retryAction: "ideas" | "produce" | "export" };

export interface WizardData {
  draft: Partial<InterviewAnswers>;
  answers: InterviewAnswers | null;
  ideas: IdeaProposal[] | null;
  ideaElegida: IdeaProposal | null;
  notaCombinacion: string;
  paquete: PaqueteDocumentos | null;
  formato: FormatoExport | null;
  apropiacion: Apropiacion | null;
  produccion: CaseProduction | null;
}

export interface WizardState {
  phase: WizardPhase;
  data: WizardData;
}

export const initialWizardState: WizardState = {
  phase: { kind: "block", n: 1 },
  data: {
    draft: {},
    answers: null,
    ideas: null,
    ideaElegida: null,
    notaCombinacion: "",
    paquete: null,
    formato: null,
    apropiacion: null,
    produccion: null,
  },
};

function loadFromStorage(): WizardState {
  if (typeof window === "undefined") return initialWizardState;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return initialWizardState;
    const parsed = JSON.parse(raw) as WizardState;
    // Nunca restauramos un estado de "cargando"/"produciendo" a mitad de camino: si el
    // docente refrescó durante un llamado al modelo, lo mandamos al paso previo estable.
    if (
      parsed.phase.kind === "ideas-loading" ||
      parsed.phase.kind === "producing" ||
      parsed.phase.kind === "exporting"
    ) {
      return { ...parsed, phase: { kind: "block", n: 6 } };
    }
    return parsed;
  } catch {
    return initialWizardState;
  }
}

export function useWizardState() {
  const [state, setState] = useState<WizardState>(initialWizardState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Leemos sessionStorage recién después del montaje (nunca en el render inicial)
    // a propósito: es la única forma de evitar un mismatch de hidratación entre el
    // HTML del servidor (que no puede conocer sessionStorage) y el cliente.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(loadFromStorage());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);

  function resetWizard() {
    window.sessionStorage.removeItem(STORAGE_KEY);
    setState(initialWizardState);
  }

  return { state, setState, hydrated, resetWizard };
}
