import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Selo } from "@/components/ui/selo";
import { db } from "@/db";
import { avaliacao, imovel, verificacao } from "@/db/schema";
import { ApagarAvaliacao, ExcluirConta } from "@/features/conta/acoes-conta";
import { exigirUsuario } from "@/lib/sessao";

export const metadata = { title: "Minha conta", robots: { index: false } };

export default async function Page() {
  const u = await exigirUsuario();
  const minhas = await db
    .select({
      id: avaliacao.id, situacao: avaliacao.situacao, codigo: verificacao.codigo, verificacao: verificacao.situacao,
      slug: imovel.slug, nome: imovel.nome,
    })
    .from(avaliacao)
    .innerJoin(imovel, eq(imovel.id, avaliacao.imovelId))
    .leftJoin(verificacao, eq(verificacao.avaliacaoId, avaliacao.id))
    .where(eq(avaliacao.autorId, u.id))
    .orderBy(desc(avaliacao.publicadaEm));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Minha conta</h1>
      <section className="space-y-3" aria-labelledby="av">
        <h2 id="av" className="text-xl font-bold">Minhas avaliações</h2>
        {minhas.length === 0 && <p>Você ainda não avaliou. <Link className="underline" href="/avaliar">Avaliar um imóvel</Link></p>}
        {minhas.map((m) => (
          <Card key={m.id} className="space-y-2">
            <p><Link className="font-bold underline" href={`/imoveis/${m.slug}`}>{m.nome}</Link>{m.situacao === "oculta" && " · oculta pela moderação"}</p>
            <p className="flex items-center gap-2 text-sm">
              {m.verificacao === "aprovada" ? <Selo tipo="verificado" /> : <Selo tipo="sem_verificacao" />}
              {m.verificacao === "pendente" && <>Código de verificação: <strong>{m.codigo}</strong></>}
              {m.verificacao === "recusada" && "Verificação recusada"}
            </p>
            <div className="flex gap-2">
              <Link className="inline-flex min-h-11 items-center underline" href="/avaliar">Editar (avalie de novo o mesmo imóvel)</Link>
              <ApagarAvaliacao id={m.id} />
            </div>
          </Card>
        ))}
      </section>
      <section className="space-y-3" aria-labelledby="dados">
        <h2 id="dados" className="text-xl font-bold">Meus dados</h2>
        <a className="inline-flex min-h-11 items-center underline" href="/api/meus-dados" download="meus-dados.json">Baixar meus dados</a>
        <ExcluirConta />
      </section>
    </div>
  );
}
