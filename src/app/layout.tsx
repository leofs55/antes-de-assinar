import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import Link from "next/link";
import { Cabecalho } from "@/components/cabecalho";
import "./globals.css";

const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Antes de Assinar", template: "%s | Antes de Assinar" },
  description: "De inquilino para inquilino: avaliações de imóveis feitas por quem já morou.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${montserrat.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:p-3">
          Ir para o conteúdo
        </a>
        <Cabecalho />
        <main id="conteudo" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
          {children}
        </main>
        <footer className="border-t border-borda px-4 py-6 text-center text-sm text-texto-suave">
          <nav className="mb-2 flex flex-wrap justify-center gap-4">
            <Link href="/como-funciona">Como funciona</Link>
            <Link href="/privacidade">Privacidade</Link>
            <Link href="/termos">Termos</Link>
          </nav>
          Antes de Assinar: de inquilino para inquilino.
        </footer>
      </body>
    </html>
  );
}
