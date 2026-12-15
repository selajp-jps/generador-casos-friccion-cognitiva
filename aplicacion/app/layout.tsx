import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Generador de Casos con Fricción Cognitiva — UNLu",
  description:
    "Herramienta del curso-taller de posgrado UNLu para diseñar casos de enseñanza con fricción cognitiva.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
