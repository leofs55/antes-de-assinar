import { eq } from "drizzle-orm";
import { db } from "@/db";
import { avaliacao, avaliacaoNota, avaliacaoProblema, imovel } from "@/db/schema";
import { obterSessao } from "@/lib/sessao";

/** LGPD: cópia dos dados da própria pessoa. O número do imóvel fica de fora de propósito (RN10). */
export async function GET() {
  const s = await obterSessao();
  if (!s) return new Response("Não autorizado", { status: 401 });
  const avs = await db
    .select({ id: avaliacao.id, imovel: imovel.nome, relato: avaliacao.relato, recomenda: avaliacao.recomenda, saiuEm: avaliacao.saiuEm, publicadaEm: avaliacao.publicadaEm })
    .from(avaliacao).innerJoin(imovel, eq(imovel.id, avaliacao.imovelId)).where(eq(avaliacao.autorId, s.user.id));
  const dados = await Promise.all(avs.map(async (a) => ({
    ...a,
    notas: await db.select({ grupo: avaliacaoNota.grupo, criterio: avaliacaoNota.criterio, nota: avaliacaoNota.nota }).from(avaliacaoNota).where(eq(avaliacaoNota.avaliacaoId, a.id)),
    problemas: (await db.select({ p: avaliacaoProblema.problema }).from(avaliacaoProblema).where(eq(avaliacaoProblema.avaliacaoId, a.id))).map((x) => x.p),
  })));
  return Response.json({ conta: { nome: s.user.name, email: s.user.email }, avaliacoes: dados });
}
