"use server";

import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { avaliacao, denuncia } from "@/db/schema";
import { obterSessao } from "@/lib/sessao";

const entrada = z.object({
  avaliacaoId: z.number().int().positive(),
  motivo: z.enum(["vinculo", "informacao_falsa", "dados_pessoais", "ofensa"]),
});

type Resultado = { ok: true } | { ok: false; erro: string };

export async function denunciar(dados: unknown): Promise<Resultado> {
  const sessao = await obterSessao();
  if (!sessao || sessao.user.bloqueado) return { ok: false, erro: "Entre na sua conta para denunciar." };

  const lido = entrada.safeParse(dados);
  if (!lido.success) return { ok: false, erro: "Escolha um motivo." };

  const [alvo] = await db.select({ autorId: avaliacao.autorId }).from(avaliacao)
    .where(and(eq(avaliacao.id, lido.data.avaliacaoId), eq(avaliacao.situacao, "publicada")));
  if (!alvo || alvo.autorId === sessao.user.id) return { ok: false, erro: "Não é possível denunciar este relato." };

  // RN16: denunciar de novo não cria outra linha.
  await db.insert(denuncia)
    .values({ ...lido.data, autorId: sessao.user.id })
    .onDuplicateKeyUpdate({ set: { motivo: lido.data.motivo } });
  return { ok: true };
}
