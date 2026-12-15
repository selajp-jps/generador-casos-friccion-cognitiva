"use client";

import { useState } from "react";
import type { Apropiacion } from "@/lib/schemas";

export function ApropiacionStep({
  onConfirm,
}: {
  onConfirm: (apropiacion: Apropiacion) => void;
}) {
  const [detalleCambiado, setDetalleCambiado] = useState("");
  const [justificacion, setJustificacion] = useState("");

  const valid = detalleCambiado.trim() && justificacion.trim();

  return (
    <div className="container stack">
      <div className="card stack">
        <h2>Antes de exportar: hacelo tuyo</h2>
        <p>
          El valor de este ejercicio depende de que te apropies del caso, no de que lo
          recibas terminado. Cambiá un dato, una institución o un detalle por algo
          reconocible de tu propia práctica docente, y contanos en dos líneas qué cambiaste
          y por qué — igual que en la actividad del curso.
        </p>

        <div className="field">
          <label htmlFor="detalleCambiado">¿Qué dato, institución o detalle cambiaste?</label>
          <input
            id="detalleCambiado"
            type="text"
            value={detalleCambiado}
            onChange={(e) => setDetalleCambiado(e.target.value)}
            placeholder="Ej: cambié la organización ficticia por una cooperativa real de mi zona"
          />
        </div>

        <div className="field">
          <label htmlFor="justificacion">¿Por qué? (dos líneas alcanzan)</label>
          <textarea
            id="justificacion"
            rows={3}
            value={justificacion}
            onChange={(e) => setJustificacion(e.target.value)}
            placeholder="Ej: mis estudiantes conocen esa cooperativa, así que el dilema les va a resultar más cercano"
          />
        </div>

        <p className="hint">
          Este texto queda como parte del dossier docente (o de un dossier mínimo, si
          elegiste solo el caso), no se descarta.
        </p>

        <div className="btn-row" style={{ justifyContent: "flex-end" }}>
          <button
            className="btn btn-primary"
            type="button"
            disabled={!valid}
            onClick={() => onConfirm({ detalleCambiado, justificacion })}
          >
            Confirmar y generar el caso
          </button>
        </div>
      </div>
    </div>
  );
}
