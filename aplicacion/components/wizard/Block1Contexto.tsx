"use client";

import { useState, type FormEvent } from "react";
import type { InterviewAnswers } from "@/lib/schemas";
import { TextField, TextAreaField } from "./FormFields";
import { WizardStepShell } from "./WizardStepShell";

export function Block1Contexto({
  draft,
  onSubmit,
}: {
  draft: Partial<InterviewAnswers>;
  onSubmit: (patch: Partial<InterviewAnswers>) => void;
}) {
  const [asignatura, setAsignatura] = useState(draft.asignatura ?? "");
  const [carrera, setCarrera] = useState(draft.carrera ?? "");
  const [universidad, setUniversidad] = useState(draft.universidad ?? "UNLu");
  const [campoDisciplinar, setCampoDisciplinar] = useState(draft.campoDisciplinar ?? "");
  const [nivel, setNivel] = useState(draft.nivel ?? "");
  const [perfilEstudiantes, setPerfilEstudiantes] = useState(draft.perfilEstudiantes ?? "");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit({
      asignatura,
      carrera,
      universidad,
      campoDisciplinar,
      nivel,
      perfilEstudiantes,
    });
  }

  const valid =
    asignatura.trim() &&
    carrera.trim() &&
    universidad.trim() &&
    campoDisciplinar.trim() &&
    nivel.trim() &&
    perfilEstudiantes.trim();

  return (
    <WizardStepShell
      step={1}
      title="Contexto académico y audiencia"
      subtitle="Contanos en qué materia y con qué estudiantes vas a usar este caso."
      onSubmit={handleSubmit}
      submitDisabled={!valid}
    >
      <TextField
        id="asignatura"
        label="¿Qué asignatura dictás?"
        value={asignatura}
        onChange={setAsignatura}
        placeholder="Ej: Introducción a la Administración"
      />
      <TextField
        id="carrera"
        label="¿En qué carrera?"
        value={carrera}
        onChange={setCarrera}
        placeholder="Ej: Licenciatura en Administración"
      />
      <TextField
        id="universidad"
        label="¿En qué universidad?"
        value={universidad}
        onChange={setUniversidad}
        placeholder="Ej: Universidad Nacional de Luján"
      />
      <TextField
        id="campoDisciplinar"
        label="¿Cuál es el campo disciplinar?"
        hint="Administración, Sociología, Ciencia Política, Historia, Educación, Derecho u otro."
        value={campoDisciplinar}
        onChange={setCampoDisciplinar}
        placeholder="Ej: Administración"
      />
      <TextField
        id="nivel"
        label="¿De qué año o nivel son tus estudiantes?"
        value={nivel}
        onChange={setNivel}
        placeholder="Ej: 2do año"
      />
      <TextAreaField
        id="perfilEstudiantes"
        label="¿Qué perfil sociocultural y saberes previos suelen tener?"
        value={perfilEstudiantes}
        onChange={setPerfilEstudiantes}
        placeholder="Ej: en su mayoría trabajan y estudian, primera generación universitaria, poca exposición previa a teoría organizacional..."
      />
    </WizardStepShell>
  );
}
