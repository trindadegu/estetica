import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vida Espaço Estética | Beleza & Bem-estar",
  description:
    "Tratamentos faciais, corporais e bem-estar com agendamento online. Limpeza de pele, drenagem linfática, massagem relaxante, depilação a laser e mais.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
