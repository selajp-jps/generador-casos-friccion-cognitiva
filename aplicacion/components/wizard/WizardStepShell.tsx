"use client";

import type { FormEvent, ReactNode } from "react";

export function WizardStepShell({
  step,
  total = 6,
  title,
  subtitle,
  onBack,
  onSubmit,
  submitLabel = "Siguiente",
  submitDisabled = false,
  children,
}: {
  step: number;
  total?: number;
  title: string;
  subtitle?: string;
  onBack?: () => void;
  onSubmit: (e: FormEvent) => void;
  submitLabel?: string;
  submitDisabled?: boolean;
  children: ReactNode;
}) {
  const pct = Math.round((step / total) * 100);

  return (
    <div className="container stack">
      <div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <p className="progress-label">
          Bloque {step} de {total}
        </p>
      </div>

      <form className="card stack" onSubmit={onSubmit}>
        <div>
          <h2>{title}</h2>
          {subtitle && <p className="hint">{subtitle}</p>}
        </div>

        {children}

        <div className="btn-row">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onBack}
            disabled={!onBack}
          >
            Atrás
          </button>
          <button className="btn btn-primary" type="submit" disabled={submitDisabled}>
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
