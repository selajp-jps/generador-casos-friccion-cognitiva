"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Passcode incorrecto.");
        setLoading(false);
        return;
      }
      router.push("/wizard");
    } catch {
      setError("No se pudo verificar el passcode. Intentá de nuevo.");
      setLoading(false);
    }
  }

  return (
    <main className="page-shell">
      <div className="page-header">
        <span className="brand">
          <strong>UNLu</strong> · Curso-taller Introducción a la IA Generativa para Docentes
          Universitarios
        </span>
      </div>

      <div className="container stack">
        <div className="card stack">
          <h1>Generador de Casos con Fricción Cognitiva</h1>
          <p>
            Esta herramienta te guía, en 6 bloques cortos, para diseñar un caso de enseñanza
            con fricción cognitiva para tu materia — con anclaje en Argentina o América
            Latina — junto con el material de apoyo docente que elijas. Al final vas a poder
            descargar todo en Word o PDF.
          </p>
        </div>

        <div className="notice notice-info">
          <strong>Aviso de privacidad.</strong> Esta herramienta envía tus respuestas a la
          API de DeepSeek para generar el caso. Evitá incluir datos
          personales de estudiantes identificables (nombres, legajos, situaciones
          particulares). Los datos de tu cátedra que sí compartas viajan a un proveedor
          externo — nada queda guardado en este servidor: al cerrar la sesión del
          navegador, se pierde.
        </div>

        <form className="card stack" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="passcode">Passcode del curso</label>
            <p className="hint">
              Te lo compartió el profesor a cargo del taller. Protege el uso de la API
              para que alcance para toda la clase.
            </p>
            <input
              id="passcode"
              type="password"
              autoComplete="off"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              required
            />
          </div>

          {error && <div className="notice notice-error">{error}</div>}

          <div className="btn-row" style={{ justifyContent: "flex-end" }}>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "Verificando…" : "Empezar"}
            </button>
          </div>
        </form>
      </div>

      <footer className="app-footer">
        Recurso del curso-taller de posgrado UNLu. Departamento de Ciencias Sociales.
      </footer>
    </main>
  );
}
