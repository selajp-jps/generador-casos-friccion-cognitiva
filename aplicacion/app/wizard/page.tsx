"use client";

import { useCallback } from "react";
import type {
  Apropiacion,
  CaseProduction,
  FormatoExport,
  IdeaProposal,
  PaqueteDocumentos,
} from "@/lib/schemas";
import { InterviewAnswersSchema, type InterviewAnswers } from "@/lib/schemas";
import type { BlockNumber } from "@/lib/wizardState";
import { useWizardState } from "@/lib/wizardState";
import { Block1Contexto } from "@/components/wizard/Block1Contexto";
import { Block2Objetivos } from "@/components/wizard/Block2Objetivos";
import { Block3Narrativa } from "@/components/wizard/Block3Narrativa";
import { Block4Friccion } from "@/components/wizard/Block4Friccion";
import { Block5Formato } from "@/components/wizard/Block5Formato";
import { Block6Andamiaje } from "@/components/wizard/Block6Andamiaje";
import { IdeaSelection } from "@/components/wizard/IdeaSelection";
import { DocumentChoice } from "@/components/wizard/DocumentChoice";
import { ApropiacionStep } from "@/components/wizard/Apropiacion";
import { LoadingScreen } from "@/components/wizard/LoadingScreen";

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  let json: { ok?: boolean; error?: string } & Partial<T>;
  try {
    json = await res.json();
  } catch {
    throw new Error(
      "El servidor tardó demasiado en responder o hubo un error temporal. Probá de nuevo en un momento."
    );
  }
  if (!res.ok || !json.ok) {
    throw new Error(json.error ?? "Ocurrió un error inesperado.");
  }
  return json as T;
}

async function triggerDownload(response: Response) {
  const blob = await response.blob();
  const cd = response.headers.get("Content-Disposition") ?? "";
  const match = cd.match(/filename="([^"]+)"/);
  const filename = match?.[1] ?? "caso.zip";
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function WizardPage() {
  const { state, setState, hydrated, resetWizard } = useWizardState();
  const { phase, data } = state;

  const goToBlock = useCallback(
    (n: BlockNumber) => {
      setState((prev) => ({ ...prev, phase: { kind: "block", n } }));
    },
    [setState]
  );

  const handleBlockSubmit = useCallback(
    async (n: BlockNumber, patch: Partial<InterviewAnswers>) => {
      const newDraft = { ...data.draft, ...patch };

      if (n < 6) {
        setState((prev) => ({
          phase: { kind: "block", n: (n + 1) as BlockNumber },
          data: { ...prev.data, draft: newDraft },
        }));
        return;
      }

      const parsed = InterviewAnswersSchema.safeParse(newDraft);
      if (!parsed.success) {
        setState((prev) => ({
          phase: {
            kind: "error",
            message:
              "Faltan datos de bloques anteriores. Volvé y revisá que todos estén completos.",
            retryAction: "ideas",
          },
          data: { ...prev.data, draft: newDraft },
        }));
        return;
      }

      setState((prev) => ({
        phase: { kind: "ideas-loading" },
        data: { ...prev.data, draft: newDraft, answers: parsed.data },
      }));

      try {
        const json = await postJson<{ ideas: IdeaProposal[] }>("/api/generate-ideas", {
          answers: parsed.data,
        });
        setState((prev) => ({
          phase: { kind: "ideas-select" },
          data: { ...prev.data, ideas: json.ideas },
        }));
      } catch (err) {
        setState((prev) => ({
          phase: {
            kind: "error",
            message: err instanceof Error ? err.message : "Error generando las ideas.",
            retryAction: "ideas",
          },
          data: prev.data,
        }));
      }
    },
    [data.draft, setState]
  );

  const handleIdeaConfirm = useCallback(
    (idea: IdeaProposal, notaCombinacion?: string) => {
      setState((prev) => ({
        phase: { kind: "doc-choice" },
        data: { ...prev.data, ideaElegida: idea, notaCombinacion: notaCombinacion ?? "" },
      }));
    },
    [setState]
  );

  const handleDocChoice = useCallback(
    (paquete: PaqueteDocumentos, formato: FormatoExport) => {
      setState((prev) => ({
        phase: { kind: "apropiacion" },
        data: { ...prev.data, paquete, formato },
      }));
    },
    [setState]
  );

  const runExport = useCallback(
    async (
      answers: InterviewAnswers,
      produccion: CaseProduction,
      apropiacion: Apropiacion,
      paquete: PaqueteDocumentos,
      formato: FormatoExport
    ) => {
      setState((prev) => ({ phase: { kind: "exporting" }, data: prev.data }));
      try {
        const res = await fetch("/api/export", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers, produccion, apropiacion, paquete, formato }),
        });
        if (!res.ok) {
          const json = await res.json().catch(() => ({}));
          throw new Error(json.error ?? "No se pudo generar el archivo para descargar.");
        }
        await triggerDownload(res);
        setState((prev) => ({ phase: { kind: "download" }, data: prev.data }));
      } catch (err) {
        setState((prev) => ({
          phase: {
            kind: "error",
            message: err instanceof Error ? err.message : "Error al exportar los archivos.",
            retryAction: "export",
          },
          data: prev.data,
        }));
      }
    },
    [setState]
  );

  const handleApropiacionConfirm = useCallback(
    async (apropiacion: Apropiacion) => {
      if (!data.answers || !data.ideaElegida || !data.paquete || !data.formato) return;
      setState((prev) => ({
        phase: { kind: "producing" },
        data: { ...prev.data, apropiacion },
      }));
      try {
        const json = await postJson<{ produccion: CaseProduction }>("/api/generate-case", {
          answers: data.answers,
          ideaElegida: data.ideaElegida,
          notaCombinacion: data.notaCombinacion || undefined,
        });
        setState((prev) => ({ phase: { kind: "exporting" }, data: { ...prev.data, produccion: json.produccion } }));
        await runExport(
          data.answers,
          json.produccion,
          apropiacion,
          data.paquete,
          data.formato
        );
      } catch (err) {
        setState((prev) => ({
          phase: {
            kind: "error",
            message: err instanceof Error ? err.message : "Error generando el caso.",
            retryAction: "produce",
          },
          data: { ...prev.data, apropiacion },
        }));
      }
    },
    [data.answers, data.ideaElegida, data.paquete, data.formato, data.notaCombinacion, setState, runExport]
  );

  const handleRetry = useCallback(async () => {
    if (phase.kind !== "error") return;
    if (phase.retryAction === "ideas") {
      goToBlock(6);
      return;
    }
    if (phase.retryAction === "produce") {
      if (data.apropiacion) {
        await handleApropiacionConfirm(data.apropiacion);
      } else {
        setState((prev) => ({ phase: { kind: "apropiacion" }, data: prev.data }));
      }
      return;
    }
    if (phase.retryAction === "export") {
      if (data.answers && data.produccion && data.apropiacion && data.paquete && data.formato) {
        await runExport(
          data.answers,
          data.produccion,
          data.apropiacion,
          data.paquete,
          data.formato
        );
      }
    }
  }, [phase, data, goToBlock, handleApropiacionConfirm, runExport, setState]);

  if (!hydrated) {
    return (
      <main className="page-shell">
        <LoadingScreen message="Cargando…" />
      </main>
    );
  }

  return (
    <main className="page-shell">
      <div className="page-header">
        <span className="brand">
          <strong>UNLu</strong> · Generador de Casos con Fricción Cognitiva
        </span>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            if (confirm("¿Reiniciar el wizard? Se pierden las respuestas de esta sesión.")) {
              resetWizard();
            }
          }}
        >
          Reiniciar
        </button>
      </div>

      {phase.kind === "block" && phase.n === 1 && (
        <Block1Contexto draft={data.draft} onSubmit={(p) => handleBlockSubmit(1, p)} />
      )}
      {phase.kind === "block" && phase.n === 2 && (
        <Block2Objetivos
          draft={data.draft}
          onBack={() => goToBlock(1)}
          onSubmit={(p) => handleBlockSubmit(2, p)}
        />
      )}
      {phase.kind === "block" && phase.n === 3 && (
        <Block3Narrativa
          draft={data.draft}
          onBack={() => goToBlock(2)}
          onSubmit={(p) => handleBlockSubmit(3, p)}
        />
      )}
      {phase.kind === "block" && phase.n === 4 && (
        <Block4Friccion
          draft={data.draft}
          onBack={() => goToBlock(3)}
          onSubmit={(p) => handleBlockSubmit(4, p)}
        />
      )}
      {phase.kind === "block" && phase.n === 5 && (
        <Block5Formato
          draft={data.draft}
          onBack={() => goToBlock(4)}
          onSubmit={(p) => handleBlockSubmit(5, p)}
        />
      )}
      {phase.kind === "block" && phase.n === 6 && (
        <Block6Andamiaje
          draft={data.draft}
          onBack={() => goToBlock(5)}
          onSubmit={(p) => handleBlockSubmit(6, p)}
        />
      )}

      {phase.kind === "ideas-loading" && (
        <LoadingScreen message="Generando 4 ideas de caso y revisando que cumplan los criterios de calidad… puede tardar un minuto." />
      )}

      {phase.kind === "ideas-select" && data.ideas && (
        <IdeaSelection ideas={data.ideas} onConfirm={handleIdeaConfirm} />
      )}

      {phase.kind === "doc-choice" && (
        <DocumentChoice
          guiaDisponible={Boolean(data.answers?.incluirGuiaDebate)}
          onConfirm={handleDocChoice}
        />
      )}

      {phase.kind === "apropiacion" && <ApropiacionStep onConfirm={handleApropiacionConfirm} />}

      {phase.kind === "producing" && (
        <LoadingScreen message="Escribiendo el caso completo… puede tardar un minuto." />
      )}

      {phase.kind === "exporting" && (
        <LoadingScreen message="Generando los archivos para descargar…" />
      )}

      {phase.kind === "download" && (
        <div className="container">
          <div className="card stack">
            <h2>Listo</h2>
            <div className="notice notice-ok">
              La descarga debería haber empezado sola. Si no pasó nada, tocá el botón de abajo.
            </div>
            <div className="btn-row" style={{ justifyContent: "flex-start" }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (
                    data.answers &&
                    data.produccion &&
                    data.apropiacion &&
                    data.paquete &&
                    data.formato
                  ) {
                    runExport(
                      data.answers,
                      data.produccion,
                      data.apropiacion,
                      data.paquete,
                      data.formato
                    );
                  }
                }}
              >
                Descargar de nuevo
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  resetWizard();
                }}
              >
                Empezar un caso nuevo
              </button>
            </div>
          </div>
        </div>
      )}

      {phase.kind === "error" && (
        <div className="container">
          <div className="card stack">
            <h2>Hubo un problema</h2>
            <div className="notice notice-error">{phase.message}</div>
            <div className="btn-row" style={{ justifyContent: "flex-start" }}>
              <button type="button" className="btn btn-primary" onClick={handleRetry}>
                Reintentar
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
