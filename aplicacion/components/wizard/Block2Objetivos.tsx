"use client";

import { useState, type FormEvent } from "react";
import type { InterviewAnswers } from "@/lib/schemas";
import { suggestConceptos } from "@/lib/inference";
import { CRITICAL_THINKING_SKILLS } from "@/lib/skillText";
import { CheckboxGroup, TextAreaField } from "./FormFields";
import { WizardStepShell } from "./WizardStepShell";

export function Block2Objetivos({
  draft,
  onBack,
  onSubmit,
}: {
  draft: Partial<InterviewAnswers>;
  onBack: () => void;
  onSubmit: (patch: Partial<InterviewAnswers>) => void;
}) {
  const [conceptosAutores, setConceptosAutores] = useState(draft.conceptosAutores ?? "");
  const [habilidadesPriorizadas, setHabilidadesPriorizadas] = useState<string[]>(
    draft.habilidadesPriorizadas ?? []
  );
  const [showSugerencia, setShowSugerencia] = useState(false);
  const [fueInferido, setFueInferido] = useState(draft.conceptosInferidos ?? false);

  const sugerencia = suggestConceptos(draft.campoDisciplinar ?? "");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!conceptosAutores.trim()) {
      setShowSugerencia(true);
      return;
    }
    onSubmit({
      conceptosAutores,
      conceptosInferidos: fueInferido,
      habilidadesPriorizadas: habilidadesPriorizadas as InterviewAnswers["habilidadesPriorizadas"],
    });
  }

  function aceptarSugerencia() {
    if (!sugerencia) return;
    setConceptosAutores(sugerencia);
    setFueInferido(true);
    setShowSugerencia(false);
  }

  return (
    <WizardStepShell
      step={2}
      title="Objetivos pedagógicos y teóricos"
      subtitle="Qué marcos conceptuales querés poner en tensión y qué habilidades de pensamiento crítico priorizás."
      onBack={onBack}
      onSubmit={handleSubmit}
      submitDisabled={habilidadesPriorizadas.length === 0}
    >
      <TextAreaField
        id="conceptosAutores"
        label="¿Qué conceptos, autores o marcos teóricos querés poner en tensión?"
        hint="Si lo dejás en blanco, te proponemos algo a partir del campo disciplinar que indicaste — pero lo vas a tener que confirmar u editar antes de seguir."
        value={conceptosAutores}
        onChange={(v) => {
          setConceptosAutores(v);
          setFueInferido(false);
        }}
        required={false}
        placeholder="Ej: racionalidad limitada de Simon vs. planificación estratégica clásica"
      />

      {showSugerencia && !conceptosAutores.trim() && (
        <div className="notice notice-info stack">
          {sugerencia ? (
            <>
              <p style={{ margin: 0 }}>
                No especificaste conceptos. A partir del campo disciplinar (
                <strong>{draft.campoDisciplinar}</strong>), te proponemos: <em>{sugerencia}</em>
              </p>
              <div>
                <button type="button" className="btn btn-secondary" onClick={aceptarSugerencia}>
                  Usar esta sugerencia
                </button>
              </div>
            </>
          ) : (
            <p style={{ margin: 0 }}>
              No pudimos inferir una sugerencia automática para este campo disciplinar — escribí
              al menos un concepto o autor para continuar.
            </p>
          )}
        </div>
      )}

      <CheckboxGroup
        label="¿Qué habilidades de pensamiento crítico priorizás? (hasta 3)"
        options={CRITICAL_THINKING_SKILLS.map((s) => ({ value: s, label: s }))}
        values={habilidadesPriorizadas}
        onChange={setHabilidadesPriorizadas}
        max={3}
      />
    </WizardStepShell>
  );
}
