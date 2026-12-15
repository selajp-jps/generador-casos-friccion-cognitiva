"use client";

import { useState, type FormEvent } from "react";
import type { InterviewAnswers } from "@/lib/schemas";
import { SimpleCheckbox } from "./FormFields";
import { WizardStepShell } from "./WizardStepShell";

export function Block6Andamiaje({
  draft,
  onBack,
  onSubmit,
}: {
  draft: Partial<InterviewAnswers>;
  onBack: () => void;
  onSubmit: (patch: Partial<InterviewAnswers>) => void;
}) {
  const [incluirGuiaDebate, setIncluirGuiaDebate] = useState(
    draft.incluirGuiaDebate ?? true
  );
  const [incluirBibliografia, setIncluirBibliografia] = useState(
    draft.incluirBibliografia ?? true
  );
  const [incluirActividadPostLectura, setIncluirActividadPostLectura] = useState(
    draft.incluirActividadPostLectura ?? true
  );

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit({ incluirGuiaDebate, incluirBibliografia, incluirActividadPostLectura });
  }

  return (
    <WizardStepShell
      step={6}
      title="Andamiaje pedagógico"
      subtitle="Qué material de apoyo querés que te sugiramos junto con el caso."
      onBack={onBack}
      onSubmit={handleSubmit}
      submitLabel="Generar 4 ideas de caso"
    >
      <SimpleCheckbox
        id="incluirGuiaDebate"
        label="Incluir guía de debate socrático"
        checked={incluirGuiaDebate}
        onChange={setIncluirGuiaDebate}
      />
      <SimpleCheckbox
        id="incluirBibliografia"
        label="Incluir bibliografía ancla"
        checked={incluirBibliografia}
        onChange={setIncluirBibliografia}
      />
      <SimpleCheckbox
        id="incluirActividadPostLectura"
        label="Sugerir actividad de pensamiento crítico post-lectura"
        checked={incluirActividadPostLectura}
        onChange={setIncluirActividadPostLectura}
      />
    </WizardStepShell>
  );
}
