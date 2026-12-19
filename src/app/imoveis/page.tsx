import Link from "next/link";
import { Botao } from "@/components/ui/botao";
import { classeControle } from "@/components/ui/campo";
import { CardImovel } from "@/features/imoveis/card-imovel";
import { listarImoveis } from "@/features/imoveis/consultas";
import { lerFiltros } from "@/features/imoveis/filtros";
import { PROBLEMAS } from "@/features/avaliacoes/problemas";

export async function generateMetadata({ searchParams }: PageProps<"/imoveis">) {
  const filtrada = Object.keys(await searchParams).length > 0;
  return { title: "Imóveis avaliados", robots: { index: !filtrada, follow: true }, alternates: { canonical: "/imoveis" } };
}

export default async function Page({ searchParams }: PageProps<"/imoveis">) {
  const sp = await searchParams;
  const f = lerFiltros(sp);
  const { itens, total, paginas, pagina } = await listarImoveis(f);

  const linkPagina = (p: number) => {
    const u = new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => (typeof v === "string" && k !== "pagina" ? [[k, v]] : [])));
    u.set("pagina", String(p));
    return `/imoveis?${u}`;
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Imóveis avaliados</h1>
      <form className="grid gap-3 sm:grid-cols-3" role="search">
        <label className="space-y-1 text-sm font-semibold sm:col-span-3">Busca
          <input name="q" defaultValue={f.q} className={classeControle} />
        </label>
        <label className="space-y-1 text-sm font-semibold">Cidade (slug)
          <input name="cidade" defaultValue={f.cidade} className={classeControle} placeholder="ex.: curitiba" />
        </label>
        <label className="space-y-1 text-sm font-semibold">Bairro (slug)
          <input name="bairro" defaultValue={f.bairro} className={classeControle} placeholder="ex.: centro" />
        </label>
        <label className="space-y-1 text-sm font-semibold">Nota mínima
          <select name="notaMin" defaultValue={f.notaMin ?? ""} className={classeControle}>
            <option value="">Qualquer</option>{[2, 3, 4].map((n) => <option key={n} value={n}>{n}+</option>)}
          </select>
        </label>
        <label className="space-y-1 text-sm font-semibold">Recomendação
          <select name="recomenda" defaultValue={f.recomenda ?? ""} className={classeControle}>
            <option value="">Qualquer</option><option value="sim">Recomendado</option><option value="com_ressalvas">Com ressalvas</option><option value="nao">Não recomendado</option>
          </select>
        </label>
        <label className="space-y-1 text-sm font-semibold">Sem relato de
          <select name="semProblema" defaultValue={f.semProblema ?? ""} className={classeControle}>
            <option value="">—</option>{Object.entries(PROBLEMAS).map(([k, p]) => <option key={k} value={k}>{p.rotulo}</option>)}
          </select>
        </label>
        <label className="space-y-1 text-sm font-semibold">Ordenar por
          <select name="ordem" defaultValue={f.ordem ?? "relevancia"} className={classeControle}>
            <option value="relevancia">Relevância</option><option value="melhor_nota">Melhor nota</option><option value="mais_avaliados">Mais avaliados</option>
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="verificados" value="1" defaultChecked={f.verificados} className="size-5" />Só verificados</label>
        <label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="resolvido" value="1" defaultChecked={f.resolvido} className="size-5" />Problema resolvido</label>
        <Botao type="submit" className="sm:col-span-3">Filtrar</Botao>
      </form>

      <p aria-live="polite" className="text-sm text-texto-suave">{total} {total === 1 ? "imóvel" : "imóveis"}</p>
      {itens.length === 0 ? (
        <p>Nenhum imóvel encontrado. <Link className="underline" href="/avaliar">Avalie o primeiro</Link>.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">{itens.map((i) => <CardImovel key={i.slug} i={i} />)}</div>
      )}
      {paginas > 1 && (
        <nav aria-label="Paginação" className="flex items-center justify-between">
          {pagina > 1 ? <Link className="min-h-11 underline" href={linkPagina(pagina - 1)}>Anterior</Link> : <span />}
          <span>Página {pagina} de {paginas}</span>
          {pagina < paginas ? <Link className="min-h-11 underline" href={linkPagina(pagina + 1)}>Próxima</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
