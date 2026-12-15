"use client";

import { useState, type FormEvent } from "react";
import type { InterviewAnswers } from "@/lib/schemas";
import { TextAreaField } from "./FormFields";
import { WizardStepShell } from "./WizardStepShell";

export function Block4Friccion({
  draft,
  onBack,
  onSubmit,
}: {
  draft: Partial<InterviewAnswers>;
  onBack: () => void;
  onSubmit: (patch: Partial<InterviewAnswers>) => void;
}) {
  const [dilemaParadoja, setDilemaParadoja] = useState(draft.dilemaParadoja ?? "");
  const [suposicionEnCrisis, setSuposicionEnCrisis] = useState(draft.suposicionEnCrisis ?? "");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit({ dilemaParadoja, suposicionEnCrisis });
  }

  const valid = dilemaParadoja.trim() && suposicionEnCrisis.trim();

  return (
    <WizardStepShell
      step={4}
      title="Tipo de fricción cognitiva"
      subtitle="El corazón del caso: qué queremos que le resulte incómodo a tus estudiantes."
      onBack={onBack}
      onSubmit={handleSubmit}
      submitDisabled={!valid}
    >
      <TextAreaField
        id="dilemaParadoja"
        label="¿Qué dilema, paradoja o pregunta incómoda querés que resuene?"
        value={dilemaParadoja}
        onChange={setDilemaParadoja}
        placeholder="Ej: ¿es posible planificar en una organización que no controla casi ninguna de sus variables?"
      />
      <TextAreaField
        id="suposicionEnCrisis"
        label="¿Qué suposición del sentido común querés poner en crisis?"
        value={suposicionEnCrisis}
        onChange={setSuposicionEnCrisis}
        placeholder="Ej: que 'planificar bien' equivale a 'controlar el futuro'"
      />
    </WizardStepShell>
  );
}
