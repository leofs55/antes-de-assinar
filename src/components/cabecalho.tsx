import Link from "next/link";
import { obterSessao } from "@/lib/sessao";
import { BotaoSair } from "@/features/conta/botao-sair";

const link = "inline-flex min-h-11 items-center px-2 hover:underline";

export async function Cabecalho() {
  const sessao = await obterSessao();
  return (
    <header className="border-b border-borda bg-cartao">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-2">
        <Link href="/" className="inline-flex min-h-11 items-center text-lg font-bold text-primaria">
          Antes de Assinar
        </Link>
        <nav aria-label="Principal" className="flex flex-wrap items-center">
          <Link href="/imoveis" className={link}>Imóveis</Link>
          <Link href="/avaliar" className={link}>Avaliar</Link>
          {sessao ? (
            <>
              <Link href="/minha-conta" className={link}>Minha conta</Link>
              {sessao.user.papel === "admin" && (
                <Link href="/moderacao" className={link}>Moderação</Link>
              )}
              <BotaoSair />
            </>
          ) : (
            <Link href="/entrar" className={link}>Entrar</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
