import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BarraCriterio } from "@/components/ui/nota";
import { ROTULOS_CRITERIOS } from "@/features/avaliacoes/problemas";
import { CRITERIOS_BAIRRO } from "@/features/avaliacoes/regras";
import { CardImovel } from "@/features/imoveis/card-imovel";
import { obterBairro } from "@/features/imoveis/consultas";

type P = PageProps<"/bairros/[uf]/[cidade]/[bairro]">;

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { uf, cidade, bairro } = await params;
  const d = await obterBairro(uf, cidade, bairro);
  if (!d) return {};
  return {
    title: `${d.bairro.nome}, ${d.bairro.cidade}/${d.bairro.uf}`,
    description: `Como é morar em ${d.bairro.nome}, ${d.bairro.cidade}: infraestrutura e imóveis avaliados por inquilinos.`,
    alternates: { canonical: `/bairros/${uf}/${cidade}/${bairro}` },
  };
}

export default async function Page({ params }: P) {
  const { uf, cidade, bairro } = await params;
  const d = await obterBairro(uf, cidade, bairro);
  if (!d) notFound();
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{d.bairro.nome}, {d.bairro.cidade}/{d.bairro.uf}</h1>
      <section aria-labelledby="infra" className="space-y-3">
        <h2 id="infra" className="text-xl font-bold">Infraestrutura do bairro</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {CRITERIOS_BAIRRO.map((c) => <BarraCriterio key={c} rotulo={ROTULOS_CRITERIOS[c]} valor={d.infra[c] ?? null} />)}
        </div>
      </section>
      <section aria-labelledby="im" className="space-y-3">
        <h2 id="im" className="text-xl font-bold">Imóveis do bairro</h2>
        <div className="grid gap-4 sm:grid-cols-2">{d.imoveis.map((i) => <CardImovel key={i.slug} i={i} />)}</div>
        {d.imoveis.length === 0 && <p className="text-texto-suave">Nenhum imóvel avaliado aqui ainda.</p>}
      </section>
    </div>
  );
}
