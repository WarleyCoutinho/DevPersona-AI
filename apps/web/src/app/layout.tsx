import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DevPersona AI — Personal Developer Intelligence",
  description: "Uma IA local-first que aprende seu estilo de engenharia de software.",
};

const RootLayout = ({ children }: Readonly<{ children: React.ReactNode }>) => (
  <html lang="pt-BR">
    <body>{children}</body>
  </html>
);

export default RootLayout;
