import Link from "next/link";
import { BotaoLink } from "@/components/ui/botao";
import { Card } from "@/components/ui/card";
import { Selo } from "@/components/ui/selo";
import { formatarNota } from "@/components/ui/nota";
import { rankingBairros, ultimosRelatos } from "@/features/imoveis/consultas";

export default async function Home() {
  const [ranking, relatos] = await Promise.all([rankingBairros(5), ultimosRelatos(3)]);
  return (
    <div className="space-y-10">
      <section className="space-y-4 text-center">
        <h1 className="text-3xl font-bold">Antes de assinar, pergunte a quem já morou.</h1>
        <p className="text-texto-suave">Avaliações de imóveis feitas por inquilinos, para quem vai alugar.</p>
        <form action="/imoveis" role="search" className="mx-auto flex max-w-xl gap-2">
          <label htmlFor="q" className="sr-only">Buscar imóvel, bairro ou cidade</label>
          <input id="q" name="q" placeholder="Prédio, bairro ou cidade" className="min-h-11 flex-1 rounded-lg border border-borda bg-cartao px-3" />
          <button className="min-h-11 rounded-lg bg-primaria px-4 font-semibold text-sobre-primaria">Buscar</button>
        </form>
      </section>

      <section aria-labelledby="como" className="grid gap-4 sm:grid-cols-3">
        <h2 id="como" className="sr-only">Como funciona</h2>
        {["Busque o imóvel", "Leia os relatos de quem morou", "Visite com o checklist na mão"].map((t, n) => (
          <Card key={t}><p className="text-2xl font-bold text-primaria">{n + 1}</p><p>{t}</p></Card>
        ))}
      </section>

      <section aria-labelledby="rank" className="space-y-3">
        <h2 id="rank" className="text-xl font-bold">Bairros mais bem avaliados</h2>
        {ranking.length === 0 ? (
          <p className="text-texto-suave">Ainda não há bairros com avaliações verificadas.</p>
        ) : (
          <ol className="space-y-2">
            {ranking.map((b) => (
              <li key={`${b.uf}${b.cidadeSlug}${b.slug}`}>
                <Link className="underline" href={`/bairros/${b.uf.toLowerCase()}/${b.cidadeSlug}/${b.slug}`}>{b.nome}, {b.cidade}/{b.uf}</Link>
                {" "}· ★ {formatarNota(b.oficial)}
              </li>
            ))}
          </ol>
        )}
      </section>

      <section aria-labelledby="rec" className="space-y-3">
        <h2 id="rec" className="text-xl font-bold">Relatos recentes</h2>
        {relatos.length === 0 ? (
          <p className="text-texto-suave">Nenhum relato ainda. Seja a primeira pessoa a contar como foi.</p>
        ) : (
          relatos.map((r) => (
            <Card key={r.slug + r.relato}>
              <p>“{r.relato}”</p>
              <p className="mt-2 flex items-center gap-2 text-sm text-texto-suave">
                <Link className="underline" href={`/imoveis/${r.slug}`}>{r.nome}</Link> · {r.bairro}, {r.cidade}
                {r.verificacao === "aprovada" ? <Selo tipo="verificado" /> : <Selo tipo="sem_verificacao" />}
              </p>
            </Card>
          ))
        )}
      </section>

      <section className="text-center"><BotaoLink href="/avaliar">Avaliar onde morei</BotaoLink></section>
    </div>
  );
}
