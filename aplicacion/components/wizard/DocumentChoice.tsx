"use client";

import { useState } from "react";
import type { FormatoExport, PaqueteDocumentos } from "@/lib/schemas";
import { ChoiceGroup } from "./FormFields";

const PAQUETE_OPTIONS = [
  {
    value: "A",
    label: "A) Solo el caso",
    description: "Para entregar directamente a los estudiantes.",
  },
  {
    value: "B",
    label: "B) Caso + dossier pedagógico",
    description: "Caso para estudiantes y ficha de uso docente.",
  },
  {
    value: "C",
    label: "C) Caso + dossier + guía de debate",
    description: "Paquete completo: los dos anteriores más la guía socrática, de uso exclusivo docente.",
  },
] as const;

const FORMATO_OPTIONS = [
  { value: "docx", label: "Word (.docx)" },
  { value: "pdf", label: "PDF (.pdf)" },
] as const;

export function DocumentChoice({
  guiaDisponible,
  onConfirm,
}: {
  guiaDisponible: boolean;
  onConfirm: (paquete: PaqueteDocumentos, formato: FormatoExport) => void;
}) {
  const [paquete, setPaquete] = useState<string>(guiaDisponible ? "C" : "B");
  const [formato, setFormato] = useState<string>("docx");

  const opciones = guiaDisponible
    ? PAQUETE_OPTIONS
    : PAQUETE_OPTIONS.filter((o) => o.value !== "C");

  return (
    <div className="container stack">
      <div className="card stack">
        <h2>Documentos y formato</h2>
        <p className="hint">Elegí qué necesitás descargar y en qué formato.</p>
        {!guiaDisponible && (
          <p className="hint">
            No pediste guía de debate socrático en el Bloque 6, así que la opción C no está
            disponible.
          </p>
        )}

        <ChoiceGroup
          name="paquete"
          label="¿Qué documentos necesitás?"
          options={opciones}
          value={paquete}
          onChange={setPaquete}
        />
        <ChoiceGroup
          name="formato"
          label="¿En qué formato?"
          options={FORMATO_OPTIONS}
          value={formato}
          onChange={setFormato}
        />

        <div className="btn-row" style={{ justifyContent: "flex-end" }}>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() =>
              onConfirm(paquete as PaqueteDocumentos, formato as FormatoExport)
            }
          >
            Continuar
          </button>
        </div>
      </div>
    </div>
  );
}
