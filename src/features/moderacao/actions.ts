"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { avaliacao, denuncia, registroModeracao, responsavelImovel, user, verificacao } from "@/db/schema";
import { enviarEmail } from "@/lib/email";
import { obterSessao } from "@/lib/sessao";

type Resultado = { ok: true } | { ok: false; erro: string };
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

const id = z.number().int().positive();
const motivo = z.string().trim().min(3, "Informe o motivo.").max(500);

/** Toda ação de moderação pede motivo e grava no registro na mesma transação. */
async function moderar(
  acao: string, alvoTipo: string, alvoId: string | number, motivoBruto: unknown,
  fn: (tx: Tx) => Promise<void>,
): Promise<Resultado> {
  const s = await obterSessao();
  if (!s || s.user.bloqueado || s.user.papel !== "admin") return { ok: false, erro: "Sem permissão." };
  const m = motivo.safeParse(motivoBruto);
  if (!m.success) return { ok: false, erro: m.error.issues[0].message };
  await db.transaction(async (tx) => {
    await fn(tx);
    await tx.insert(registroModeracao).values({
      moderadorId: s.user.id, acao, alvoTipo, alvoId: String(alvoId), motivo: m.data,
    });
  });
  revalidatePath("/moderacao");
  revalidatePath("/imoveis", "layout");
  revalidatePath("/");
  return { ok: true };
}

/** E-mail ao autor. Falha de envio não desfaz a decisão já gravada. */
async function avisarAutor(avaliacaoId: number, assunto: string, texto: string) {
  const [a] = await db.select({ email: user.email }).from(avaliacao)
    .innerJoin(user, eq(user.id, avaliacao.autorId)).where(eq(avaliacao.id, avaliacaoId));
  if (!a) return;
  try { await enviarEmail(a.email, assunto, texto); } catch (e) { console.error("falha ao enviar e-mail de moderação", (e as Error).message); }
}

export async function decidirVerificacao(avaliacaoId: unknown, aprovar: boolean, m: unknown) {
  const i = id.safeParse(avaliacaoId);
  if (!i.success) return { ok: false, erro: "Avaliação inválida." } as const;
  const s = await obterSessao();
  const r = await moderar(aprovar ? "verificar" : "recusar_verificacao", "avaliacao", i.data, m, async (tx) => {
    await tx.update(verificacao)
      .set({ situacao: aprovar ? "aprovada" : "recusada", decididaPor: s!.user.id, decididaEm: new Date() })
      .where(eq(verificacao.avaliacaoId, i.data));
  });
  if (r.ok) await avisarAutor(i.data, "Sua verificação foi decidida", aprovar ? "Sua avaliação foi verificada e agora conta na nota oficial." : "Não conseguimos verificar sua avaliação. Ela segue visível, sem contar na nota oficial.");
  return r;
}

export async function ocultarAvaliacao(avaliacaoId: unknown, ocultar: boolean, m: unknown) {
  const i = id.safeParse(avaliacaoId);
  if (!i.success) return { ok: false, erro: "Avaliação inválida." } as const;
  const r = await moderar(ocultar ? "ocultar" : "reexibir", "avaliacao", i.data, m, async (tx) => {
    await tx.update(avaliacao).set({ situacao: ocultar ? "oculta" : "publicada" }).where(eq(avaliacao.id, i.data));
  });
  if (r.ok && ocultar) await avisarAutor(i.data, "Seu relato foi ocultado", "Seu relato foi ocultado por não seguir as regras de publicação.");
  return r;
}

export async function bloquearAutor(usuarioId: unknown, bloquear: boolean, m: unknown) {
  const u = z.string().min(1).max(36).safeParse(usuarioId);
  if (!u.success) return { ok: false, erro: "Usuário inválido." } as const;
  return moderar(bloquear ? "bloquear" : "desbloquear", "usuario", u.data, m, async (tx) => {
    await tx.update(user).set({ bloqueado: bloquear }).where(and(eq(user.id, u.data), eq(user.papel, "morador")));
  });
}

export async function decidirDenuncias(avaliacaoId: unknown, procedente: boolean, m: unknown) {
  const i = id.safeParse(avaliacaoId);
  if (!i.success) return { ok: false, erro: "Avaliação inválida." } as const;
  return moderar(procedente ? "denuncia_procedente" : "denuncia_improcedente", "avaliacao", i.data, m, async (tx) => {
    await tx.update(denuncia).set({ situacao: procedente ? "procedente" : "improcedente" })
      .where(and(eq(denuncia.avaliacaoId, i.data), eq(denuncia.situacao, "aberta")));
  });
}

export async function decidirResponsavel(imovelId: unknown, usuarioId: unknown, aprovar: boolean, m: unknown) {
  const i = id.safeParse(imovelId);
  const u = z.string().min(1).max(36).safeParse(usuarioId);
  if (!i.success || !u.success) return { ok: false, erro: "Pedido inválido." } as const;
  return moderar(aprovar ? "aprovar_responsavel" : "recusar_responsavel", "imovel", i.data, m, async (tx) => {
    await tx.update(responsavelImovel).set({ situacao: aprovar ? "aprovado" : "recusado" })
      .where(and(eq(responsavelImovel.imovelId, i.data), eq(responsavelImovel.usuarioId, u.data)));
  });
}
