"use client";

import { useState } from "react";
import type { IdeaProposal } from "@/lib/schemas";

export function IdeaSelection({
  ideas,
  onConfirm,
}: {
  ideas: IdeaProposal[];
  onConfirm: (idea: IdeaProposal, notaCombinacion?: string) => void;
}) {
  const [seleccionada, setSeleccionada] = useState<number | null>(null);
  const [combinar, setCombinar] = useState(false);
  const [notaCombinacion, setNotaCombinacion] = useState("");

  const idea = ideas.find((i) => i.numero === seleccionada) ?? null;

  return (
    <div className="container stack">
      <div className="card stack">
        <h2>Elegí una idea</h2>
        <p className="hint">
          Estas son las 4 propuestas. Elegí la que más te convenza, o marcá &quot;combinar
          elementos de dos&quot; y contanos qué querés mezclar.
        </p>
      </div>

      <div className="stack">
        {ideas.map((i) => (
          <div
            key={i.numero}
            className={`idea-card${seleccionada === i.numero ? " selected" : ""}`}
            role="button"
            tabIndex={0}
            onClick={() => setSeleccionada(i.numero)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setSeleccionada(i.numero);
            }}
          >
            <div className="idea-title">
              Idea {i.numero} — {i.titulo}
            </div>
            <p style={{ margin: 0 }}>{i.descripcion}</p>
            <div className="idea-meta">
              <strong>Conceptos en tensión:</strong> {i.conceptosEnTension.join(", ")}
            </div>
            <div className="idea-meta">
              <strong>Habilidades:</strong> {i.habilidadesMovilizadas.join(", ")}
            </div>
            <div className="idea-meta">
              <strong>Fricción:</strong> {i.friccion}
            </div>
            <div className="idea-meta">
              <strong>Dilema abierto:</strong> {i.dilemaAbierto}
            </div>
          </div>
        ))}
      </div>

      <div className="card stack">
        <label className="checkbox-row" htmlFor="combinar">
          <input
            id="combinar"
            type="checkbox"
            checked={combinar}
            onChange={(e) => setCombinar(e.target.checked)}
          />
          <span>Quiero combinar elementos de dos ideas</span>
        </label>
        {combinar && (
          <div className="field">
            <label htmlFor="notaCombinacion">
              Contanos qué querés combinar (por ejemplo &quot;la ambientación de la idea 2
              con el dilema de la idea 5&quot;)
            </label>
            <textarea
              id="notaCombinacion"
              value={notaCombinacion}
              onChange={(e) => setNotaCombinacion(e.target.value)}
              rows={3}
            />
          </div>
        )}

        <div className="btn-row" style={{ justifyContent: "flex-end" }}>
          <button
            className="btn btn-primary"
            type="button"
            disabled={!idea || (combinar && !notaCombinacion.trim())}
            onClick={() => idea && onConfirm(idea, combinar ? notaCombinacion : undefined)}
          >
            Elegir esta idea
          </button>
        </div>
      </div>
    </div>
  );
}
