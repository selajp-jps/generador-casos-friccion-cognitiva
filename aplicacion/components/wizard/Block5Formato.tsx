"use client";

import { useState, type FormEvent } from "react";
import type { InterviewAnswers } from "@/lib/schemas";
import {
  CIERRE_OPTIONS,
  EXTENSION_OPTIONS,
  RECURSOS_TIPOGRAFICOS_OPTIONS,
  REGISTRO_OPTIONS,
} from "@/lib/skillText";
import { ChoiceGroup, CheckboxGroup, TextField } from "./FormFields";
import { WizardStepShell } from "./WizardStepShell";

export function Block5Formato({
  draft,
  onBack,
  onSubmit,
}: {
  draft: Partial<InterviewAnswers>;
  onBack: () => void;
  onSubmit: (patch: Partial<InterviewAnswers>) => void;
}) {
  const [extension, setExtension] = useState(draft.extension ?? "");
  const [registroTextual, setRegistroTextual] = useState(draft.registroTextual ?? "");
  const [registroOtro, setRegistroOtro] = useState(draft.registroOtro ?? "");
  const [recursosTipograficos, setRecursosTipograficos] = useState<string[]>(
    draft.recursosTipograficos ?? []
  );
  const [modalidadCierre, setModalidadCierre] = useState(draft.modalidadCierre ?? "");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit({
      extension: extension as InterviewAnswers["extension"],
      registroTextual: registroTextual as InterviewAnswers["registroTextual"],
      registroOtro: registroTextual === "otro" ? registroOtro : undefined,
      recursosTipograficos:
        recursosTipograficos as InterviewAnswers["recursosTipograficos"],
      modalidadCierre: modalidadCierre as InterviewAnswers["modalidadCierre"],
    });
  }

  const valid =
    extension &&
    registroTextual &&
    (registroTextual !== "otro" || registroOtro.trim()) &&
    modalidadCierre;

  return (
    <WizardStepShell
      step={5}
      title="Formato, extensión y cierre"
      subtitle="Cómo se ve y se lee el caso terminado."
      onBack={onBack}
      onSubmit={handleSubmit}
      submitDisabled={!valid}
    >
      <ChoiceGroup
        name="extension"
        label="Extensión"
        options={EXTENSION_OPTIONS}
        value={extension}
        onChange={setExtension}
      />
      <ChoiceGroup
        name="registroTextual"
        label="Registro textual preferido"
        options={REGISTRO_OPTIONS}
        value={registroTextual}
        onChange={setRegistroTextual}
      />
      {registroTextual === "otro" && (
        <TextField
          id="registroOtro"
          label="Especificá el registro"
          value={registroOtro}
          onChange={setRegistroOtro}
        />
      )}
      <CheckboxGroup
        label="Recursos tipográficos (opcional, podés elegir varios)"
        options={RECURSOS_TIPOGRAFICOS_OPTIONS}
        values={recursosTipograficos}
        onChange={setRecursosTipograficos}
      />
      <ChoiceGroup
        name="modalidadCierre"
        label="Modalidad de cierre"
        options={CIERRE_OPTIONS}
        value={modalidadCierre}
        onChange={setModalidadCierre}
      />
    </WizardStepShell>
  );
}
