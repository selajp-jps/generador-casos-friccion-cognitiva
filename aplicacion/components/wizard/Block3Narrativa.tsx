"use client";

import { useState, type FormEvent } from "react";
import type { InterviewAnswers } from "@/lib/schemas";
import { NATURALEZA_NARRATIVA_OPTIONS } from "@/lib/skillText";
import { ChoiceGroup, TextField } from "./FormFields";
import { WizardStepShell } from "./WizardStepShell";

export function Block3Narrativa({
  draft,
  onBack,
  onSubmit,
}: {
  draft: Partial<InterviewAnswers>;
  onBack: () => void;
  onSubmit: (patch: Partial<InterviewAnswers>) => void;
}) {
  const [naturalezaNarrativa, setNaturalezaNarrativa] = useState(
    draft.naturalezaNarrativa ?? ""
  );
  const [alcanceGeografico, setAlcanceGeografico] = useState(draft.alcanceGeografico ?? "");
  const [alcanceTemporal, setAlcanceTemporal] = useState(draft.alcanceTemporal ?? "");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit({
      naturalezaNarrativa: naturalezaNarrativa as InterviewAnswers["naturalezaNarrativa"],
      alcanceGeografico,
      alcanceTemporal,
    });
  }

  const valid = naturalezaNarrativa && alcanceGeografico.trim() && alcanceTemporal.trim();

  return (
    <WizardStepShell
      step={3}
      title="Naturaleza narrativa"
      subtitle="Cómo va a estar construido el relato y dónde/cuándo transcurre."
      onBack={onBack}
      onSubmit={handleSubmit}
      submitDisabled={!valid}
    >
      <ChoiceGroup
        name="naturalezaNarrativa"
        label="¿Hecho real, caso ficticio verosímil, escenario contrafáctico o tensión conceptual?"
        options={NATURALEZA_NARRATIVA_OPTIONS}
        value={naturalezaNarrativa}
        onChange={setNaturalezaNarrativa}
      />
      <TextField
        id="alcanceGeografico"
        label="¿Alcance geográfico?"
        hint="Ciudad, región o país donde transcurre. Recordá: anclaje en Argentina o América Latina."
        value={alcanceGeografico}
        onChange={setAlcanceGeografico}
        placeholder="Ej: Luján, provincia de Buenos Aires"
      />
      <TextField
        id="alcanceTemporal"
        label="¿Alcance temporal?"
        value={alcanceTemporal}
        onChange={setAlcanceTemporal}
        placeholder="Ej: actualidad, post-pandemia"
      />
    </WizardStepShell>
  );
}
