"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { avaliacao, confirmacaoResolucao, imovel, resposta, responsavelImovel, verificacao } from "@/db/schema";
import { obterSessao } from "@/lib/sessao";
import { CHAVES_PROBLEMAS } from "../avaliacoes/problemas";
import { temDadosPessoais } from "../avaliacoes/texto";
import { podeConfirmar } from "./regras";

type Resultado = { ok: true } | { ok: false; erro: string };
const entrar = async () => {
  const s = await obterSessao();
  return s && !s.user.bloqueado ? s.user : null;
};

/** D2: o pedido fica pendente até a administração aprovar. */
export async function pedirResponsabilidade(imovelId: number): Promise<Resultado> {
  const u = await entrar();
  if (!u) return { ok: false, erro: "Entre na sua conta." };
  const id = z.number().int().positive().safeParse(imovelId);
  if (!id.success) return { ok: false, erro: "Imóvel inválido." };
  const [im] = await db.select({ id: imovel.id }).from(imovel).where(eq(imovel.id, id.data));
  if (!im) return { ok: false, erro: "Imóvel não encontrado." };
  await db.insert(responsavelImovel).values({ imovelId: im.id, usuarioId: u.id })
    .onDuplicateKeyUpdate({ set: { imovelId: sql`imovel_id` } });
  return { ok: true };
}

const entradaResposta = z.object({
  imovelId: z.number().int().positive(),
  problema: z.enum(CHAVES_PROBLEMAS).optional(),
  texto: z.string().trim().min(1, "Escreva a resposta.").max(600, "Máximo de 600 caracteres.")
    .refine((t) => !temDadosPessoais(t), "Retire telefone, e-mail, link ou número do imóvel do texto."),
});

export async function responder(dados: unknown): Promise<Resultado> {
  const u = await entrar();
  if (!u) return { ok: false, erro: "Entre na sua conta." };
  const lido = entradaResposta.safeParse(dados);
  if (!lido.success) return { ok: false, erro: lido.error.issues[0]?.message ?? "Dados inválidos." };

  const [resp] = await db.select({ s: responsavelImovel.situacao }).from(responsavelImovel)
    .where(and(eq(responsavelImovel.imovelId, lido.data.imovelId), eq(responsavelImovel.usuarioId, u.id)));
  if (resp?.s !== "aprovado") return { ok: false, erro: "Você ainda não foi aprovado como responsável por este imóvel." };

  await db.insert(resposta).values({ ...lido.data, autorId: u.id });
  const [im] = await db.select({ slug: imovel.slug }).from(imovel).where(eq(imovel.id, lido.data.imovelId));
  revalidatePath(`/imoveis/${im.slug}`);
  return { ok: true };
}

export async function confirmarResolucao(respostaId: number): Promise<Resultado> {
  const u = await entrar();
  if (!u) return { ok: false, erro: "Entre na sua conta." };
  const id = z.number().int().positive().safeParse(respostaId);
  if (!id.success) return { ok: false, erro: "Resposta inválida." };

  const [r] = await db.select({ imovelId: resposta.imovelId, autorId: resposta.autorId, slug: imovel.slug })
    .from(resposta).innerJoin(imovel, eq(imovel.id, resposta.imovelId))
    .where(and(eq(resposta.id, id.data), eq(resposta.situacao, "publicada")));
  if (!r) return { ok: false, erro: "Resposta não encontrada." };

  const [minha] = await db.select({ id: avaliacao.id }).from(avaliacao)
    .innerJoin(verificacao, eq(verificacao.avaliacaoId, avaliacao.id))
    .where(and(eq(avaliacao.imovelId, r.imovelId), eq(avaliacao.autorId, u.id),
      eq(avaliacao.situacao, "publicada"), eq(verificacao.situacao, "aprovada")));

  if (!podeConfirmar({ usuarioId: u.id, autorDaRespostaId: r.autorId, moradorVerificado: !!minha })) {
    return { ok: false, erro: "Só moradores verificados deste imóvel podem confirmar." };
  }
  await db.insert(confirmacaoResolucao).values({ respostaId: id.data, avaliacaoId: minha.id })
    .onDuplicateKeyUpdate({ set: { respostaId: sql`resposta_id` } });
  revalidatePath(`/imoveis/${r.slug}`);
  return { ok: true };
}
