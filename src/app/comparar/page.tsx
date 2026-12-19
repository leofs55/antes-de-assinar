import { Card } from "@/components/ui/card";
import { classeControle } from "@/components/ui/campo";
import { BarraCriterio, Nota } from "@/components/ui/nota";
import { ROTULOS_CRITERIOS } from "@/features/avaliacoes/problemas";
import { CRITERIOS_IMOVEL } from "@/features/avaliacoes/regras";
import { obterImovel } from "@/features/imoveis/consultas";
import { compararNotas } from "@/features/imoveis/regras";

export const metadata = { title: "Comparar imóveis", robots: { index: false } };

export default async function Page({ searchParams }: PageProps<"/comparar">) {
  const sp = await searchParams;
  const [a, b] = await Promise.all(["a", "b"].map((k) => (typeof sp[k] === "string" ? obterImovel(sp[k] as string) : null)));
  const melhor = a && b ? compararNotas(a.resumo.oficial, b.resumo.oficial) : null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Comparar imóveis</h1>
      <form className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1 text-sm font-semibold">Imóvel A (endereço da página)<input name="a" defaultValue={typeof sp.a === "string" ? sp.a : ""} className={classeControle} /></label>
        <label className="space-y-1 text-sm font-semibold">Imóvel B<input name="b" defaultValue={typeof sp.b === "string" ? sp.b : ""} className={classeControle} /></label>
        <button className="min-h-11 self-end rounded-lg bg-primaria px-4 font-semibold text-sobre-primaria">Comparar</button>
      </form>
      {a && b ? (
        <>
          {a.resumo.oficial !== null !== (b.resumo.oficial !== null) && (
            <p role="note" className="rounded-lg bg-aviso-fundo p-3 text-aviso">Só um dos imóveis tem avaliação verificada, por isso não apontamos o melhor.</p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {[["a", a], ["b", b]].map(([k, d]) => {
              const x = d as typeof a;
              return (
                <Card key={k as string} className="space-y-3">
                  <h2 className="text-lg font-bold">{x.imovel.nome} {melhor === k && "· melhor nota"}</h2>
                  {x.resumo.oficial !== null ? <Nota valor={x.resumo.oficial} /> : <Nota valor={x.resumo.provisoria} provisoria />}
                  {CRITERIOS_IMOVEL.map((c) => <BarraCriterio key={c} rotulo={ROTULOS_CRITERIOS[c]} valor={x.criterios[c] ?? null} />)}
                </Card>
              );
            })}
          </div>
          {melhor === "empate" && <p>Os dois têm a mesma nota.</p>}
        </>
      ) : (
        <p className="text-texto-suave">Informe os dois imóveis. Existindo na busca, o endereço da página é a última parte do link.</p>
      )}
    </div>
  );
}
