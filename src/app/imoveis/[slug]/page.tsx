import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { BarraCriterio, Nota } from "@/components/ui/nota";
import { Selo } from "@/components/ui/selo";
import { ROTULOS_CRITERIOS } from "@/features/avaliacoes/problemas";
import { CRITERIOS_IMOVEL } from "@/features/avaliacoes/regras";
import { obterImovel } from "@/features/imoveis/consultas";
import { BotaoDenunciar } from "@/features/denuncias/botao-denunciar";
import { BotaoConfirmar } from "@/features/respostas/botao-confirmar";

export async function generateMetadata({ params }: PageProps<"/imoveis/[slug]">): Promise<Metadata> {
  const d = await obterImovel((await params).slug);
  if (!d) return {};
  const nota = d.resumo.oficial !== null ? ` Nota ${d.resumo.oficial.toFixed(1)} de 5.` : "";
  return {
    title: `${d.imovel.nome}, ${d.imovel.bairro}`,
    description: `Avaliações de quem morou em ${d.imovel.nome}, ${d.imovel.bairro}, ${d.imovel.cidade}/${d.imovel.uf}.${nota}`,
    alternates: { canonical: `/imoveis/${d.imovel.slug}` },
  };
}

const rotuloRecomenda = { sim: "Recomenda", com_ressalvas: "Recomenda com ressalvas", nao: "Não recomenda" };

export default async function Page({ params }: PageProps<"/imoveis/[slug]">) {
  const d = await obterImovel((await params).slug);
  if (!d) notFound();
  const { imovel: im, resumo } = d;
  const semNota = resumo.oficial === null;

  // Dados estruturados só com nota oficial. `<` escapado para não fechar a tag.
  const jsonLd = resumo.oficial !== null && JSON.stringify({
    "@context": "https://schema.org", "@type": "Place", name: im.nome,
    aggregateRating: { "@type": "AggregateRating", ratingValue: resumo.oficial.toFixed(1), reviewCount: resumo.verificadas, bestRating: 5 },
  }).replace(/</g, "\\u003c");

  return (
    <div className="space-y-8">
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />}
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">{im.nome}</h1>
        <p className="text-texto-suave">
          <Link className="underline" href={`/bairros/${im.uf.toLowerCase()}/${im.cidadeSlug}/${im.bairroSlug}`}>{im.bairro}</Link>, {im.cidade}/{im.uf}
          {im.tipo === "rua" && " · avaliações desta rua, de casas diferentes"}
        </p>
        <p className="text-xl">
          {semNota ? <Nota valor={resumo.provisoria} provisoria /> : <Nota valor={resumo.oficial} />}
        </p>
        <p className="flex items-center gap-2 text-sm">
          {semNota ? <Selo tipo="sem_verificacao" /> : <Selo tipo="verificado" />}
          {resumo.verificadas} verificadas de {resumo.total} {resumo.total === 1 ? "avaliação" : "avaliações"}
        </p>
        {resumo.total === 1 && (
          <p className="text-sm text-texto-suave">Só um relato: leia com cautela.</p>
        )}
        <Link className="inline-flex min-h-11 items-center font-semibold underline" href={`/imoveis/${im.slug}/responder`}>Sou responsável pelo imóvel</Link>
      </header>

      {resumo.total === 0 ? (
        <p>Este imóvel ainda não tem avaliações. <Link className="underline" href="/avaliar">Seja a primeira pessoa a avaliar</Link>.</p>
      ) : (
        <>
          <section aria-labelledby="notas" className="space-y-3">
            <h2 id="notas" className="text-xl font-bold">Notas por critério</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {CRITERIOS_IMOVEL.map((c) => <BarraCriterio key={c} rotulo={ROTULOS_CRITERIOS[c]} valor={d.criterios[c] ?? null} />)}
            </div>
            {semNota && <p className="text-sm text-texto-suave">Notas por critério só aparecem com avaliação verificada.</p>}
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <Card>
              <h2 className="font-bold">Pontos bons</h2>
              {d.bons.length ? <ul className="list-disc pl-5">{d.bons.map((c) => <li key={c}>{ROTULOS_CRITERIOS[c]}</li>)}</ul> : <p className="text-sm text-texto-suave">Nenhum destaque ainda.</p>}
            </Card>
            <Card>
              <h2 className="font-bold">Pontos de atenção</h2>
              {d.atencao.length || d.checklist.length ? (
                <ul className="list-disc pl-5">
                  {d.atencao.map((c) => <li key={c}>{ROTULOS_CRITERIOS[c]}</li>)}
                  {d.checklist.map((c) => <li key={c.problema}>{c.rotulo}</li>)}
                </ul>
              ) : <p className="text-sm text-texto-suave">Nenhum ponto de atenção relatado.</p>}
            </Card>
          </section>

          {d.checklist.length > 0 && (
            <section aria-labelledby="check" className="space-y-2">
              <h2 id="check" className="text-xl font-bold">Checklist da visita</h2>
              <ul className="space-y-2">
                {d.checklist.map((c) => <li key={c.problema}><strong>{c.rotulo}:</strong> {c.dica}</li>)}
              </ul>
            </section>
          )}

          <section aria-labelledby="relatos" className="space-y-3">
            <h2 id="relatos" className="text-xl font-bold">Relatos</h2>
            {d.relatos.length === 0 && <p className="text-texto-suave">Ninguém escreveu um relato ainda.</p>}
            {d.relatos.map((r) => (
              <Card key={r.id}>
                <p className="flex flex-wrap items-center gap-2 text-sm">
                  {r.verificada ? <Selo tipo="verificado" /> : <Selo tipo="sem_verificacao" />}
                  <span>{rotuloRecomenda[r.recomenda]}</span>
                </p>
                <p className="mt-2">{r.relato}</p>
                <BotaoDenunciar avaliacaoId={r.id} />
              </Card>
            ))}
          </section>

          {d.respostas.length > 0 && (
            <section aria-labelledby="resp" className="space-y-3">
              <h2 id="resp" className="text-xl font-bold">Resposta do responsável</h2>
              <p className="text-sm text-texto-suave">Estas respostas não alteram a nota.</p>
              {d.respostas.map((r) => (
                <Card key={r.id}>
                  {r.resolvido && <Selo tipo="resolvido" />}
                  <p className="mt-2">{r.texto}</p>
                  {!r.resolvido && <BotaoConfirmar respostaId={r.id} />}
                </Card>
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
}
