import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  checkPasscode,
  createSessionCookieValue,
} from "@/lib/auth";

export async function POST(request: Request) {
  if (!process.env.ACCESS_PASSCODE) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "El servidor no tiene configurado ACCESS_PASSCODE. Avisá a quien administra la app.",
      },
      { status: 500 }
    );
  }

  let body: { passcode?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Solicitud inválida." },
      { status: 400 }
    );
  }

  const passcode = typeof body.passcode === "string" ? body.passcode : "";
  if (!passcode || !checkPasscode(passcode)) {
    return NextResponse.json(
      { ok: false, error: "Passcode incorrecto." },
      { status: 401 }
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, createSessionCookieValue(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return response;
}
