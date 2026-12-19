import { Card } from "@/components/ui/card";
import { AcaoModeracao } from "@/features/moderacao/acao";
import { alertasDeFraude, filaDenuncias, filaVerificacao, pedidosResponsavel } from "@/features/moderacao/consultas";
import { exigirAdmin } from "@/lib/sessao";

export const metadata = { title: "Moderação", robots: { index: false } };

const ROTULO_ALERTA = {
  notas_altas_sem_verificacao: "3 ou mais notas altas sem verificação em 30 dias",
  texto_repetido: "Texto repetido no mesmo imóvel",
  conta_unica_nota_alta: "Conta com um único relato de nota alta",
  dados_pessoais: "Dados pessoais no texto",
};

export default async function Page({ searchParams }: PageProps<"/moderacao">) {
  await exigirAdmin();
  const { codigo } = await searchParams;
  const [fila, denuncias, alertas, pedidos] = await Promise.all([
    filaVerificacao(typeof codigo === "string" ? codigo : undefined), filaDenuncias(), alertasDeFraude(), pedidosResponsavel(),
  ]);
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Moderação</h1>

      <section className="space-y-3" aria-labelledby="ver">
        <h2 id="ver" className="text-xl font-bold">Fila de verificação ({fila.length})</h2>
        <form role="search" className="flex gap-2">
          <label htmlFor="codigo" className="sr-only">Buscar por código</label>
          <input id="codigo" name="codigo" defaultValue={typeof codigo === "string" ? codigo : ""} placeholder="Código" className="min-h-11 rounded-lg border border-borda bg-cartao px-3" />
          <button className="min-h-11 rounded-lg border border-borda px-4">Buscar</button>
        </form>
        {fila.map((f) => (
          <Card key={f.avaliacaoId}>
            <p><strong>{f.codigo}</strong> · {f.imovel} · nº {f.numero ?? "—"}</p>
            <AcaoModeracao tipo="verificacao" id={f.avaliacaoId} />
          </Card>
        ))}
        {fila.length === 0 && <p className="text-texto-suave">Nada pendente.</p>}
      </section>

      <section className="space-y-3" aria-labelledby="den">
        <h2 id="den" className="text-xl font-bold">Denúncias abertas ({denuncias.length})</h2>
        {denuncias.map((d) => (
          <Card key={d.avaliacaoId}>
            <p>{d.total} denúncia(s) · {d.imovel} · {d.situacao}</p>
            <p className="my-2">“{d.relato}”</p>
            <AcaoModeracao tipo="denuncia" id={d.avaliacaoId} />
            <AcaoModeracao tipo="ocultar" id={d.avaliacaoId} oculta={d.situacao === "oculta"} />
            <AcaoModeracao tipo="bloquear" usuarioId={d.autorId} />
          </Card>
        ))}
        {denuncias.length === 0 && <p className="text-texto-suave">Nenhuma denúncia aberta.</p>}
      </section>

      <section className="space-y-3" aria-labelledby="ale">
        <h2 id="ale" className="text-xl font-bold">Alertas de fraude ({alertas.length})</h2>
        <ul className="list-disc pl-5">
          {alertas.map((a, i) => <li key={i}>{ROTULO_ALERTA[a.tipo]}: avaliações {a.avaliacaoIds.join(", ")}</li>)}
        </ul>
        {alertas.length === 0 && <p className="text-texto-suave">Nenhum alerta.</p>}
      </section>

      <section className="space-y-3" aria-labelledby="res">
        <h2 id="res" className="text-xl font-bold">Pedidos de responsável ({pedidos.length})</h2>
        {pedidos.map((p) => (
          <Card key={`${p.imovelId}${p.usuarioId}`}>
            <p>{p.email} quer responder por {p.imovel}</p>
            <AcaoModeracao tipo="responsavel" imovelId={p.imovelId} usuarioId={p.usuarioId} />
          </Card>
        ))}
      </section>
    </div>
  );
}
