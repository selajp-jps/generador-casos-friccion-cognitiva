import { createHmac, timingSafeEqual } from "crypto";

export const SESSION_COOKIE_NAME = "gc_session";
const SESSION_DURATION_MS = 12 * 60 * 60 * 1000; // 12 horas: alcanza para una jornada de curso

function getSigningSecret(): string {
  // Se deriva del passcode compartido para no exigirle a Pablo una segunda variable
  // de entorno. Quien no conoce el passcode no puede firmar una cookie válida.
  const passcode = process.env.ACCESS_PASSCODE;
  if (!passcode) {
    throw new Error("Falta la variable de entorno ACCESS_PASSCODE.");
  }
  return `gen-casos-cs::${passcode}`;
}

function sign(value: string): string {
  return createHmac("sha256", getSigningSecret()).update(value).digest("hex");
}

export function createSessionCookieValue(): string {
  const expiresAt = Date.now() + SESSION_DURATION_MS;
  const payload = String(expiresAt);
  const signature = sign(payload);
  return `${payload}.${signature}`;
}

export function isValidSessionCookieValue(value: string | undefined | null): boolean {
  if (!value) return false;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return false;

  const expected = sign(payload);
  const expectedBuf = Buffer.from(expected, "hex");
  const actualBuf = Buffer.from(signature, "hex");
  if (expectedBuf.length !== actualBuf.length) return false;
  if (!timingSafeEqual(expectedBuf, actualBuf)) return false;

  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;

  return true;
}

export function checkPasscode(candidate: string): boolean {
  const expected = process.env.ACCESS_PASSCODE;
  if (!expected) return false;
  const expectedBuf = Buffer.from(expected);
  const candidateBuf = Buffer.from(candidate);
  if (expectedBuf.length !== candidateBuf.length) return false;
  return timingSafeEqual(expectedBuf, candidateBuf);
}

export const SESSION_MAX_AGE_SECONDS = SESSION_DURATION_MS / 1000;
