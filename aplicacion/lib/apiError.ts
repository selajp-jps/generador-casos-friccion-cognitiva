import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { DeepSeekError } from "./deepseek";

const STATUS_BY_KIND: Record<DeepSeekError["kind"], number> = {
  config: 500,
  rate_limit: 429,
  auth: 500,
  insufficient_balance: 402,
  network: 502,
  invalid_response: 502,
  unknown: 502,
};

export function errorResponse(err: unknown) {
  if (err instanceof DeepSeekError) {
    return NextResponse.json(
      { ok: false, error: err.message, kind: err.kind },
      { status: STATUS_BY_KIND[err.kind] }
    );
  }
  if (err instanceof ZodError) {
    return NextResponse.json(
      { ok: false, error: "Los datos enviados no tienen el formato esperado." },
      { status: 400 }
    );
  }
  const message = err instanceof Error ? err.message : "Error inesperado.";
  return NextResponse.json({ ok: false, error: message }, { status: 500 });
}
